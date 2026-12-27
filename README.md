# Optics Motion · 折射率与色散

**[播放完整演示](https://rainnagel.github.io/optics-motion/)**　·　[棱镜耦合](https://rainnagel.github.io/optics-motion/#6)　·　[阿贝数](https://rainnagel.github.io/optics-motion/#7)　·　[下载离线版](https://github.com/rainnagel/optics-motion/archive/refs/heads/main.zip)

同一束光穿过透镜，为什么蓝光和红光的焦点不同？这份 16 页的中文演示从色差出发，沿测量光路追踪信号，展示如何从反射光强和角度数据中读出材料性质。

[![棱镜分光、透镜色差、反射光强与色散曲线的动画预览](preview.gif)](https://rainnagel.github.io/optics-motion/)

## 从哪里开始

- **[01–04　色散与量程](https://rainnagel.github.io/optics-motion/#2)**　观察三条谱线的焦点，比较不同测量方法能覆盖的折射率区间。
- **[05–08　光路与计算](https://rainnagel.github.io/optics-motion/#5)**　转动棱镜，观察反射强度的共振谷，再用三个波长的折射率计算阿贝数。
- **[09–12　测量与验收](https://rainnagel.github.io/optics-motion/#9)**　从标准片核查到误差分析，检查预算配置能否满足验收条件。
- **[13–16　成本与选型](https://rainnagel.github.io/optics-motion/#13)**　比较五年运行成本，整理需要向供应商核实的条件。

## 播放方式

下载 ZIP 并解压，保留同目录的文件，用现代浏览器打开 `index.html`。无需安装依赖或启动本地服务器。

| 操作 | 键盘 |
| --- | --- |
| 前后翻页 | ← / → |
| 重播当前页 | R |
| 跳到首页或末页 | Home / End |
| 进入或退出全屏 | F / Esc |

手机可左右滑动或用底部菜单选页。竖屏时图文按阅读顺序排列，横屏展示完整画面。系统开启减少动态效果后，翻页直接显示结果。

## 实现

- [slides.js](slides.js) 存放标题、分节和正文。
- [scenes.js](scenes.js) 定义每页的 SVG 图形和动画。播放进度控制光路、图表与仪器示意图。
- [transitions.js](transitions.js) 沿图形轮廓等距采样，匹配相邻页面的轮廓点，再用裁剪路径连接两个场景。
- [player.js](player.js) 与 [style.css](style.css) 处理页面布局、键盘、触控和带页码的链接。

这份作品由课程小组调研演示整理而来，公开版使用独立网页播放器和矢量示意图。图示侧重原理，未按真实尺寸绘制。仪器参数、配置、价格和验收条件均为教学案例，实际使用请核对厂商手册和正式报价。

## English

[Open the presentation](https://rainnagel.github.io/optics-motion/) to follow a light beam through a prism, inspect a resonance dip, and see how three refractive indices determine the Abbe number. The 16 slides are in Chinese. Each diagram is drawn with SVG and animated in JavaScript.

For offline viewing, extract the [ZIP](https://github.com/rainnagel/optics-motion/archive/refs/heads/main.zip) and open `index.html`. Use the arrow keys to navigate, **R** to replay a scene and **F** for full screen. On phones, swipe between slides or use the page menu.
