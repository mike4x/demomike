# Galaxy Christmas Tree · Cây thông Giáng Sinh Ngân Hà

基于 **Three.js (WebGL2 GLSL ES 3.00)** 与 **MediaPipe Hands** 构建的互动 3D Cây thông Giáng Sinh Ngân Hà，融合螺旋生长开场动画、多主题切换、可Chỉnh sửa lời chúc mùa đông与粒子文字烟花、内置圣诞音乐与真实烟花音效、3D 圆形流金Ảnh画廊、二维码分享与摄像头Điều khiển bằng cử chỉ。

- **在线体验（GitHub Pages）**：https://zwxll.github.io/galaxy-christmas-tree/
- **抖音教程与作者主页**：抖音号 **`Vvxxx1223`**（抖音主页有详细使用教程视频）

## 效果预览

| 星河Cây thông Giáng Sinh与绚丽烟花 | 定制粒子文字烟花Lời chúc |
| :---: | :---: |
| <img src="./docs/images/preview-tree-fireworks.jpg" alt="星河Cây thông Giáng Sinh与绚丽烟花" width="420" /> | <img src="./docs/images/preview-blessing-text.jpg" alt="定制粒子文字烟花Lời chúc" width="420" /> |

| 3D 粒子ẢnhTrình diễn pháo hoa | Mở rộng tinh vân与圆形流金Ảnh画廊 |
| :---: | :---: |
| <img src="./docs/images/preview-photo-fireworks.jpg" alt="3D 粒子ẢnhTrình diễn pháo hoa" width="420" /> | <img src="./docs/images/preview-nebula-gallery.jpg" alt="Mở rộng tinh vân与圆形流金Ảnh画廊" width="420" /> |

## 核心特性

- **螺旋生长开场动画 & 轻量 HDR Bloom**：8.7 万+ 分层星河粒子（12 圈波纹底座、四旋臂星盘、螺旋绸带、流苏、十字星芒、飘雪、流星与 SDF 五角星），搭配 1/4 分辨率轻量 3-Pass 泛光，高帧率Mượt运行。
- **4 套星河主题平滑切换**：Ngân hà vàng hồng、Cực quang xanh băng、Xanh lục vàng cổ điển、Tinh vân tím violet一键过渡。
- **内置圣诞音乐 & 真实烟花立体声效**：
  - 内置 3 首可切换圣诞曲目（`🔔 Jingle Bells Pop` / `✨ Silent Night Starlight` / `🎄 We Wish You Swing`），采用钟琴音色、Warm Pad 三和弦铺底与雪橇铃沙锤动态合成，支持一键「Đổi nhạc」。
  - 集成真实录制的烟花升空、空中炸响与噼啪尾音 MP3 立体声样本，以及翻页、散开、聚合、切换主题等交互音效。
  - 统一默认Bật按钮，等待粒子首帧渲染后同步起播，并适配 iOS 静音键播放会话与微信内置浏览器解锁。
- **Ảnh粒子Trình diễn pháo hoa & 定制粒子文字烟花**：
  - 点击「Trình diễn pháo hoa」或比出烟花Cử chỉ后进入 `3 → 2 → 1` 粒子倒计时。
  - 若已Tải ảnh lên，每张Ảnh会依次化作 3D 粒子烟花在夜空中盛大绽放（支持单张居中、双张并排及移动端多组联放）；若未Tải ảnh lên，也可展示定制的Lời chúc者名字与烟花粒子文字。
- **可Chỉnh sửa lời chúc mùa đông语**：支持点击左上角艺术字标题直接修改，或通过工具栏「Lời chúc」编辑开场后的逐字冬日寄语、Lời chúc者名字与Chữ trên pháo hoa（本地自动保存）。
- **独立渲染 3D 圆形Ảnh画廊**：最多支持上传 25 张个人Ảnh或生成示例贺卡（IndexedDB 本地持久化 + sRGB 规范化）；Cây thông Giáng Sinh形态隐藏保持纯净，Mở rộng tinh vân态以圆形流金光环徽章优雅浮现，点击、按 `G` 或Chụm ngón tay可放大观赏。
- **二维码云端分享 & 海报保存**：从「Ảnh」上传挂件，点击「Chia sẻ cây thông」选择Ảnh或纯文字Lời chúc生成免登录分享二维码，并支持一键保存/移动端系统分享海报；本浏览器可在「Quản lý chia sẻ」中重新打开二维码或撤销链接。
- **摄像头Điều khiển bằng cử chỉ（零拷贝预览 + 可Thu gọn悬浮窗）**：
  - ✊ **Nắm tay**：Thu về hình cây thông
  - 🖐 **Xòe bàn tay**：散开为 3D Tinh vân与Ảnh画廊
  - 🤏 **Chụm ngón tay**：配合金色指尖准星光圈精准抓取/放回Ảnh（无Ảnh时撒落星光）
  - **3 → 2 → 1**：先伸食指、中指和无名指，再依次Thu gọn无名指、中指，触发Trình diễn pháo hoa
  - 👋 **Di chuyển tay & khoảng cách**：采用位移跟随平滑旋转（手移动时跟随旋转、停手即停）与手距动态缩放
- **移动端Ngang màn hình与沉浸交互**：手机端支持一键切换Ngang màn hình/Toàn màn hình；点击画布可同步隐藏或Mở rộng右上角同一竖列的Cài đặt、音乐与Ngang màn hình按钮。

## 快捷键与操作

| 操作 | 功能 |
| --- | --- |
| 鼠标拖拽 / 单指滑动 | 旋转 3D 视角 |
| 滚轮 / 双指Chụm ngón tay | 缩放远近 |
| 点击画布 | 撒落 3D 星光粒子与脉冲波纹（移动端同步切换控制按钮显隐） |
| `Space` | 暂停 / Tiếp tục tự xoay |
| `I` | Phát lại hoạt ảnh mở đầu |
| `X` / `2` | 切换「Cây thông Giáng Sinh ↔ Mở rộng tinh vân」 |
| `T` / `1` | 切回Cây thông Giáng Sinh形态 |
| `G` / `Esc` | 抓取最近Ảnh（无Ảnh时打开管理）/ 退出聚焦或Dừng pháo hoa秀 |
| `M` | Bật / 静音音乐与音效 |
| `N` | Chuyển bài nhạc Giáng Sinh |
| `R` / `F` / `H` | Đặt lại góc nhìn / Bật/tắt toàn màn hình / Thu gọn或Mở rộng工具栏 |

## 本地开发

```bash
npm install
npm run dev
```

测试与生产构建：

```bash
npm test
npm run build
```

分享后端安装与部署见 [Supabase 部署清单](./supabase/README.md)。

## Thông tin mã nguồn mở và bản quyền

- 欢迎大家体验和使用本开源项目！如果喜欢这个项目，欢迎点一个 **Star ⭐** 支持一下！
- Để xem bản trình diễn và hướng dẫn sử dụng chi tiết, hãy theo dõi Douyin của tác giả:**`Vvxxx1223`**. Có video hướng dẫn chi tiết trên Douyin.
- **原创声明**：本项目代码与视觉/交互设计均为个人倾心打造。如需基于本项目进行二次创作、转载、视频展示或用于其他场景，**请务必明确标注原创来源与作者信息（本 GitHub 仓库及抖音号 `Vvxxx1223`）**；未经授权严禁抹除署名、倒卖或违规商用，**侵权必究**。

## 支持作者

制作不易，你的支持是我最大的动力！如果这个作品给你或重要的人带去了冬日里的浪漫与快乐，欢迎稍微支持一下我的作品，感谢使用！

<p align="center">
  <img src="./docs/images/support-alipay.jpg" alt="支持作者支付宝二维码" width="260" />
</p>
