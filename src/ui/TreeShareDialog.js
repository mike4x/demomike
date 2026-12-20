import {
  MAX_SHARE_PHOTOS, createTreeShare, requestTreeShare, treeShareIdentity, treeShareUrl,
} from '../storage/TreeShare.js';
import { renderTreeSharePoster } from './TreeSharePoster.js';

const SHARER_NAME_KEY = 'galaxy_tree_sharer_name';

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function createUploadNoticeCard() {
  const card = element('div', '', 'tree-share-uploading-card');
  const head = element('div', '', 'tree-share-uploading-head');
  const spinner = element('span', '', 'tree-share-spinner');
  spinner.setAttribute('aria-hidden', 'true');
  const progress = element('span', 'Đang chuẩn bị tải lên…', 'tree-share-uploading-progress');
  head.append(spinner, progress);

  const notice = element('section', '', 'tree-share-notice');
  notice.append(
    element('strong', 'Thông tin mã nguồn mở và bản quyền', 'tree-share-notice-title'),
    element('p', 'Chào mừng bạn trải nghiệm dự án mã nguồn mở này! Nếu yêu thích, hãy nhấn Star ⭐ để ủng hộ!'),
  );

  const tutorial = element('p');
  tutorial.append(
    'Để xem bản trình diễn và hướng dẫn sử dụng chi tiết, hãy theo dõi Douyin của tác giả:',
    element('strong', 'Vvxxx1223', 'tree-share-notice-accent'),
    '. Có video hướng dẫn chi tiết trên Douyin.',
  );

  const copyright = element('p');
  copyright.append(
    element('strong', 'Tuyên bố tác giả:', 'tree-share-notice-accent'),
    'Mã nguồn, thiết kế hình ảnh và tương tác của dự án do tác giả tự thực hiện. Khi chỉnh sửa, đăng lại, giới thiệu trong video hoặc sử dụng cho mục đích khác, vui lòng ghi rõ nguồn gốc và thông tin tác giả (kho GitHub này và tài khoản Douyin Vvxxx1223). Không được xóa thông tin tác giả, bán lại hoặc sử dụng thương mại trái phép khi chưa được cho phép.',
  );

  notice.append(tutorial, copyright);
  card.append(head, notice);
  return { card, progress };
}

function button(text, onClick, className = 'tool-btn') {
  const node = element('button', text, className);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

function loadSharerName() {
  try {
    return localStorage.getItem(SHARER_NAME_KEY) || '';
  } catch {
    return '';
  }
}

function saveSharerName(name) {
  try {
    if (name) localStorage.setItem(SHARER_NAME_KEY, name);
    else localStorage.removeItem(SHARER_NAME_KEY);
  } catch {
    // 忽略本地存储异常
  }
}

export function isMobileDevice(win = globalThis.window, nav = globalThis.navigator) {
  const ua = nav?.userAgent || '';
  if (/Android|iPhone|iPad|iPod|Mobile|MicroMessenger/i.test(ua)) return true;
  return Boolean(win?.matchMedia?.('(pointer: coarse)')?.matches);
}

function canvasToBlob(canvas, type, quality) {
  if (!canvas?.toBlob) return Promise.resolve(null);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob || null), type, quality);
  });
}

export function canShareImageFile(file, nav = globalThis.navigator) {
  if (!file || typeof nav?.share !== 'function') return false;
  if (typeof nav.canShare !== 'function') return true;
  try {
    return Boolean(nav.canShare({ files: [file] }));
  } catch {
    return false;
  }
}

export function savePosterImage({
  blob,
  file,
  filename,
  mobile = isMobileDevice(),
  nav = globalThis.navigator,
  doc = globalThis.document,
  urlApi = globalThis.URL,
}) {
  if (mobile) {
    if (canShareImageFile(file, nav)) {
      const sharePromise = nav.share({ files: [file] });
      return Promise.resolve(sharePromise).then(
        () => ({ outcome: 'shared', message: 'Đã mở chức năng lưu của hệ thống. Vui lòng kiểm tra ảnh áp phích trong thư viện.' }),
        (err) =>
          err?.name === 'AbortError'
            ? { outcome: 'cancelled', message: '已Hủy系统保存，也可直接长按上方海报选择「存储到Ảnh」。' }
            : { outcome: 'long-press', message: '当前浏览器不支持一键存相册，请直接长按上方海报选择「存储到Ảnh / 保存图片」。' }
      );
    }
    return Promise.resolve({
      outcome: 'long-press',
      message: '请直接长按上方海报Ảnh，选择「Lưu vào thư viện ảnh / 存储到Ảnh」。',
    });
  }

  if (!blob) {
    return Promise.resolve({ outcome: 'error', message: '海报导出失败，请右键海报保存' });
  }
  const href = urlApi.createObjectURL(blob);
  const a = doc.createElement('a');
  a.href = href;
  a.download = filename;
  doc.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => urlApi.revokeObjectURL(href), 15000);
  return Promise.resolve({ outcome: 'downloaded', message: 'Đã bắt đầu tải áp phích.' });
}

export class TreeShareDialog {
  constructor(getTree) {
    this.getTree = getTree;
    this.dialog = document.getElementById('tree-share-dialog');
    this.title = document.getElementById('tree-share-title');
    this.content = document.getElementById('tree-share-content');
    this.status = document.getElementById('tree-share-status');
    this.closeButton = document.getElementById('tree-share-close');
    this.dialog.addEventListener('cancel', (event) => {
      if (this.closeButton.disabled) event.preventDefault();
    });
    document.getElementById('btn-tree-share').addEventListener('click', () => this.selectPhotos());
    document.getElementById('btn-tree-share-manage').addEventListener('click', () => {
      this.open('Quản lý chia sẻ');
      this.manage();
    });
  }

  open(title) {
    this.title.textContent = title;
    this.content.replaceChildren();
    this.status.textContent = '';
    if (!this.dialog.open) this.dialog.showModal();
  }

  selectPhotos() {
    this.open('Chia sẻ cây thông');
    const tree = this.getTree();
    const note = element('p', '当前主题、Lời chúc语和选中的Ảnh（可选）将一起Tạo áp phích chia sẻ。拿到链接或二维码的人都能查看。', 'photo-modal-tip');
    const sharerField = element('label', '', 'blessing-field');
    sharerField.append(element('span', '分享者署名（选填，将印在海报上）'));
    const sharerInput = element('input', '', 'blessing-input');
    sharerInput.type = 'text';
    sharerInput.maxLength = 24;
    sharerInput.placeholder = 'Ví dụ: Tên của bạn / Ánh Sao';
    sharerInput.value = loadSharerName();
    sharerField.append(sharerInput);

    const grid = element('div', '', 'photo-grid tree-share-selection');
    const choices = tree.photos.map((src, index) => {
      const card = element('label', '', 'photo-thumb-card');
      const checkbox = element('input');
      checkbox.type = 'checkbox';
      checkbox.setAttribute('aria-label', 'Chọn ảnh thứ ' + (index + 1) + ' ');
      checkbox.checked = index < MAX_SHARE_PHOTOS;
      const img = element('img');
      img.src = src;
      img.alt = '';
      img.loading = 'lazy';
      card.append(img, checkbox);
      grid.append(card);
      return checkbox;
    });
    const form = element('div', '', 'tree-share-form');
    const actions = element('div', '', 'photo-modal-actions');
    const submit = button('Tải lên và tạo áp phích chia sẻ', async () => {
      const photos = tree.photos.filter((_, index) => choices[index].checked);
      const sharerName = sharerInput.value.trim();
      saveSharerName(sharerName);
      submit.disabled = this.closeButton.disabled = sharerInput.disabled = true;
      choices.forEach((choice) => { choice.disabled = true; });
      const { card, progress } = createUploadNoticeCard();
      form.classList.add('hidden');
      this.content.append(card);
      this.status.textContent = '';
      try {
        const treeCanvas = tree.captureTree?.();
        const id = await createTreeShare({ ...tree, photos }, {
          onProgress: (message) => { progress.textContent = message; },
        });
        await this.showLink(id, {
          greeting: tree.greeting,
          blessing: tree.blessing,
          sharerName,
          themeId: tree.themeId,
          photoCount: photos.length,
          treeCanvas,
        });
      } catch (error) {
        card.remove();
        form.classList.remove('hidden');
        this.status.textContent = error.message;
      } finally {
        this.closeButton.disabled = sharerInput.disabled = false;
        choices.forEach((choice) => { choice.disabled = false; });
        submit.disabled = false;
      }
    }, 'tool-btn active');
    const update = () => {
      const count = choices.filter((choice) => choice.checked).length;
      if (!tree.photos.length) {
        this.status.textContent = 'Chưa tải ảnh lên · Có thể chia sẻ cây thông và lời chúc mùa đông';
      } else if (!count) {
        this.status.textContent = 'Đã chọn 0 ảnh · Chỉ chia sẻ cây thông và lời chúc mùa đông';
      } else {
        this.status.textContent = '已选 ' + count + ' 张 · 每份最多 ' + MAX_SHARE_PHOTOS + ' 张';
      }
      submit.textContent = count > 0 ? 'Tải lên và tạo áp phích chia sẻ' : 'Tạo áp phích chia sẻ';
      submit.disabled = count > MAX_SHARE_PHOTOS;
    };
    grid.addEventListener('change', update);
    actions.append(submit);
    if (tree.photos.length) {
      form.append(note, sharerField, grid, actions);
    } else {
      form.append(note, sharerField, actions);
    }
    this.content.append(form);
    update();
  }

  async showLink(shareId, meta = {}) {
    this.open('Áp phích chia sẻ cây thông Giáng Sinh');
    const url = treeShareUrl(shareId);
    const note = element('p', 'Lưu áp phích后发送到微信，好友扫码即可观赏Cây thông Giáng Sinh与Ảnh。', 'photo-modal-tip');
    const field = element('input', '', 'blessing-input tree-share-link');
    field.readOnly = true;
    field.value = url;
    field.setAttribute('aria-label', 'Liên kết chia sẻ');
    field.addEventListener('focus', () => field.select());
    const actions = element('div', '', 'photo-modal-actions');
    const open = element('a', 'Mở nội dung chia sẻ', 'tool-btn');
    open.href = url;
    open.target = '_blank';
    open.rel = 'noopener';
    actions.append(button('Sao chép liên kết', async () => {
      try {
        await navigator.clipboard.writeText(url);
        this.status.textContent = 'Đã sao chép liên kết';
      } catch {
        field.focus();
        this.status.textContent = '请手动复制选中的链接';
      }
    }), open);
    this.content.append(note, field, actions);
    this.status.textContent = 'Đang tạo áp phích chia sẻ…';
    try {
      const tree = this.getTree();
      const canvas = await renderTreeSharePoster({
        treeCanvas: meta.treeCanvas ?? tree.captureTree?.(),
        greeting: meta.greeting ?? tree.greeting,
        blessing: meta.blessing ?? tree.blessing,
        sharerName: meta.sharerName ?? loadSharerName(),
        themeId: meta.themeId ?? tree.themeId,
        photoCount: meta.photoCount ?? tree.photos.length,
        shareUrl: url,
      });
      const mobile = isMobileDevice();
      const mimeType = mobile ? 'image/jpeg' : 'image/png';
      const quality = mobile ? 0.95 : undefined;
      const filename = mobile ? '星河Áp phích chia sẻ cây thông Giáng Sinh.jpg' : '星河Áp phích chia sẻ cây thông Giáng Sinh.png';

      const image = element('img', '', 'tree-share-poster');
      image.src = canvas.toDataURL(mimeType, quality);
      image.alt = '星河Áp phích chia sẻ cây thông Giáng Sinh';

      const posterBlob = await canvasToBlob(canvas, mimeType, quality);
      const posterFile =
        posterBlob && typeof File !== 'undefined'
          ? new File([posterBlob], filename, { type: mimeType })
          : null;
      const mobileCanShare = mobile && canShareImageFile(posterFile);
      const saveLabel = !mobile ? 'Lưu áp phích' : mobileCanShare ? 'Lưu vào thư viện ảnh' : 'Nhấn giữ áp phích để lưu ảnh';

      const saveBtn = button(saveLabel, async () => {
        const result = await savePosterImage({
          blob: posterBlob,
          file: posterFile,
          filename,
          mobile,
        });
        this.status.textContent = result.message;
        if (result.outcome === 'long-press') {
          image.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
        }
      }, 'tool-btn active');

      note.after(image);
      actions.prepend(saveBtn);
      if (mobile) {
        note.textContent = mobileCanShare
          ? '点击「Lưu vào thư viện ảnh」后在系统弹窗中选择「存储图像」，或长按海报保存为Ảnh。'
          : '请直接长按上方海报Ảnh，选择「Lưu vào thư viện ảnh / 存储到Ảnh」。';
        this.status.textContent = mobileCanShare
          ? '海报Ảnh已生成，点击「Lưu vào thư viện ảnh」或长按图片即可存入相册。'
          : '海报Ảnh已生成，请长按上方图片Lưu vào thư viện ảnh。';
      } else {
        this.status.textContent = '分享海报已生成，保存后发给好友扫码即可观赏。';
      }
    } catch {
      this.status.textContent = '海报生成失败，仍可复制下方链接分享。';
    }
  }

  async manage() {
    const identity = treeShareIdentity();
    if (!identity) {
      this.status.textContent = 'Trình duyệt này chưa có nội dung chia sẻ nào để quản lý.';
      return;
    }
    this.status.textContent = 'Đang đọc lịch sử chia sẻ…';
    this.closeButton.disabled = true;
    try {
      const result = await requestTreeShare({ action: 'list', ...identity });
      const list = element('div', '', 'tree-share-history');
      const actions = element('div', '', 'photo-modal-actions');
      const update = async (action, shareId) => {
        if (action === 'revoke' && !window.confirm('撤销这份分享或草稿？原二维码将失效。')) return;
        [...list.querySelectorAll('button'), ...actions.querySelectorAll('button')]
          .forEach((node) => { node.disabled = true; });
        this.closeButton.disabled = true;
        try {
          await requestTreeShare({ action, ...identity, shareId });
          await this.manage();
        } catch (error) {
          this.status.textContent = error.message;
          [...list.querySelectorAll('button'), ...actions.querySelectorAll('button')]
            .forEach((node) => { node.disabled = false; });
        } finally {
          this.closeButton.disabled = false;
        }
      };
      for (const share of result.shares) {
        const row = element('section', '', 'tree-share-history-row');
        const rowActions = element('div', '', 'photo-modal-actions');
        const published = share.kind === 'published';
        row.append(element('strong', share.greeting), element('p',
          (published ? 'Đã đăng' : 'Bản nháp tải lên') + ' · ' + share.photoCount + ' 张 · ' +
          new Date(share.updatedAt).toLocaleString(), 'photo-modal-tip'));
        if (published) {
          rowActions.append(button('Xem áp phích', () => this.showLink(share.shareId, {
            greeting: share.greeting,
            themeId: share.themeId,
            photoCount: share.photoCount,
          })));
        }
        rowActions.append(button(published ? 'Thu hồi chia sẻ' : 'Xóa bản nháp',
          () => update('revoke', share.shareId)));
        row.append(rowActions);
        list.append(row);
      }
      if (result.cleanupPending) {
        actions.append(button('重试清理', () => update('retry-cleanup')));
      }
      this.content.replaceChildren(list, actions);
      this.status.textContent = result.shares.length ? '' : '此浏览器没有可管理的分享。';
    } catch (error) {
      this.status.textContent = error.message;
    } finally {
      this.closeButton.disabled = false;
    }
  }
}
