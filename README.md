# 漫游动物园 · Zoo Explorer

[步行入园](previews/walk.jpg) · [全园地图](previews/map.jpg) · [路口选方向](previews/walk-maze.jpg) · [地图上找路](previews/maze.jpg)

[看云桥公园](previews/park.jpg) · [看识字卡](previews/chinese.jpg) · [看三景全图](previews/panorama.jpg) · [看小猪跳水](previews/diving.jpg) · [看小兔跳圈](previews/rabbit.jpg)

## 离线客户端发布包

| 设备 | 安装包 | 打开方式 |
| --- | --- | --- |
| Windows x64 | [Windows 免安装包](dist/releases/zoo-explorer-windows-x64.zip) | 完整解压，在文件夹里双击 `Zoo Explorer.exe`。 |
| Mac Apple 芯片 | [Apple 芯片版](dist/releases/zoo-explorer-mac-apple-silicon.zip) | 解压并打开 `Zoo Explorer.app`。 |
| Mac Intel | [Intel 版](dist/releases/zoo-explorer-mac-intel.zip) | 解压并打开 `Zoo Explorer.app`。 |
| 网页和平板 | [GitHub Pages 部署包](dist/releases/zoo-explorer-web-pages.zip) | 解压并发布到 HTTPS 静态站点，在线下载资源一次后即可离线使用。 |
| 通用电脑浏览器 | [单文件离线版](dist/releases/zoo-explorer-offline.html) | 保存 HTML 后用浏览器打开，所有资源已内置。 |

桌面版无需联网。Mac 版采用本地临时签名，尚未通过 Apple 公证。Windows 版未签发发布者签名。其他电脑首次打开时，系统可能提示核验发布者。可使用 [SHA-256 校验文件](dist/releases/SHA256SUMS.txt) 核对收到的文件。

桌面与 Pages 发布包中的游戏脚本先混淆，再用 AES-256-GCM 封装。启动器在本机内存中解密。密钥与启动器一同分发，具备逆向经验的人仍有可能恢复运行中的脚本。单文件 HTML 使用代码混淆，便于在不同电脑的浏览器中直接断网打开。

## 电脑和平板如何打开

**电脑**　双击 [dist/index.html](dist/index.html) 即可在浏览器里离线玩。图片、字体、普通话与英语语音都已内置。本机预览服务运行时，可以打开[长卷首页](http://127.0.0.1:4158/play/)、[直接步行入园](http://127.0.0.1:4158/play/?view=walk)或[查看全园地图](http://127.0.0.1:4158/play/?view=map)。

**平板**　推荐横屏，竖屏也支持点按、拖动与切换学习模式。

1. 让 Mac 和平板连到同一个可信 Wi-Fi。在 Mac 上双击 [平板访问.command](平板访问.command)。
2. 用平板扫描终端里的二维码，或在浏览器输入窗口中显示的完整网址。建议使用新版 Safari 或 Chrome。
3. 游玩期间让 Mac 保持唤醒，保留终端窗口。结束后按 Control + C 关闭入口。每次启动都会生成新的链接，需重新扫码。

平板入口按需启动，只在一个局域网地址的 4159 端口提供游戏页面及相关素材。二维码在电脑上生成。请勿将链接转发给不相关的人。若平板打不开，确认两台设备处于同一网络且允许设备互访。访客网络可能限制互访。

## GitHub Pages 与平板离线使用

- 电脑可以直接保存上面的单文件版，约 69 MB。存好后双击打开，即使外网不可用也能游玩。
- 要发布网页版，将 [GitHub Pages 部署包](dist/zoo-english-pages.zip)解压，把其中的文件上传到独立仓库根目录，保留 `.nojekyll`。在 **Settings → Pages → Build and deployment** 选择 **Deploy from a branch**，选发布分支和 **/(root)**。发布完成后，在同一页查看真实网址。GitHub 免费账户可以用公开仓库发布。
- iPad 首次需要联网。用 Safari 打开网址，在分享菜单中选择“添加到主屏幕”，开启“作为网页 App 打开”。随后从主屏幕启动动物园，在“家长中心”完成验证后点“下载离线资源”。出现“离线资源已就绪”后，可以用飞行模式验证是否能重新打开。下载包含两种语言的录音和所有游戏画面，约 52 MiB。
- 已下载的网页可以离线游玩。删除网站数据或系统释放浏览器存储后，需要重新联网下载。局域网入口适合同一 Wi-Fi 内使用，网页离线下载入口需要 HTTPS 或本机预览地址。电脑单文件版可作为备用。

## 边玩边学

- 右上角可选**中文识字**或**英语启蒙**。首次打开默认英语。切换后保留当前动物，词语、例句、练习和朗读随之变化。图鉴里也可以切换。浏览器会记住上次选择，两种模式分别记录学过的字词。
- 切到中文后，点大熊猫，选“认字组词”。点图片或整词听“大熊猫”，点方块看单字拼音、组词和例句。轻声字还会显示它单独读的声调。点“听音选字”复习。共 82 张字卡，包含 118 个不同汉字。
- 在英语模式下，点动物听英语，点名字或句子重听。进入“去认识”可练习首字母拼读、听音找动物、喂食和跟读拍照。
- 可以在展馆里点动物听例句，点顶部词语重听，用两侧箭头或键盘方向键换动物。老虎页还有“看绘本”。
- 在家长中心可以看学过的词语和设定休息提醒。

## 沿河看长卷

- 从云桥公园出发。点右上角“看全景”或卷轴图标，点画面进入竹溪山谷、云桥公园或星光码头。
- 左右拖动、滚动滚轮、点下方箭头或圆点都能换景。键盘左右键也可以换景。点“沿河漫游”会自动前行，配有轻音乐，可暂停或静音。
- 长卷里有 24 种可互动的动物。试着点一只鸭子，或找到坐游船的小猪。还可以点桥、游船、风筝、灯笼、瀑布、公园、竹子、花朵、河流和蝴蝶，学习 10 个景物词。
- 星光码头的摩天轮、旋转木马和舞台可以点。点“动物剧场”可直接看表演。点“全园探索”从游客视角入园，点“回到长卷”回到河边。

## 步行和看地图

- 进入“全园探索”后，拖动鼠标或手指向四周看。点“前进”会沿面前的园路走到下一个路口或站点。可用“左看”“右看”调整朝向。电脑上按 ↑ 前进，← 和 → 转头，↓ 回头。点动物可以听读和学习。
- 左上角可切换“步行视角”和“俯瞰地图”。右上小地图的红点标示当前位置，扇形表示面朝方向。平板可以双指缩放俯瞰地图，电脑可以用滚轮缩放。点右侧定位按钮可以切换全园和近景。
- 全园有 176 个道路节点，包含 76 个可停留的路口或站点。点地图图标查找场馆。俯瞰地图里还可以乘摆渡车或听音寻路。
- 动物图鉴收录 72 个中英词条，地图上有 82 只可点选的动物。中国动物页可以按秦岭四宝的顺序认识大熊猫、川金丝猴、朱鹮和羚牛。
- 在 6 个主题区各拍一张游戏画面可获奖状。小动物剧场有小猪跳水、小兔跳圈、鹦鹉飞行和企鹅群舞。马戏团可数彩球、指挥魔术小兔和海豹。游乐场可以控制转速、寻找颜色。

## 在动物园道路上走迷宫

1. 在任一视角点“道路迷宫”。每局从当前位置出发，按顺序找三只动物。小地图上的黄点标示当前目标，点任务卡可以重听动物名。
2. 在路口点方向箭头，或按相应的数字键选路。俯瞰地图里也可以直接点路上的绿色箭头。避开红色路障，走到尽头可以原路返回。
3. 点“提示”，步行时镜头会对准下一段路，俯瞰时会显示金色虚线。中途可以切换视角，已收集的星星会保留。
4. 找齐三颗星后可以继续游园或再走一次。中途点“换一局”重新生成路线和目标，点“退出迷宫”恢复普通园路。

## 素材与学习范围

现代长卷三景和 6 张动物图集使用内置 imagegen 生成。[现代场景与动物提示词](art/modern-prompts.md)包含每张原画的链接。游客和远景建筑绘在背景中，动物、游船、水波等由 Canvas 2D 单独绘制和控制。全园探索的两种视角共用一套道路坐标。步行视角使用 2.5D 透视投影，沿道路移动时能看到远近和遮挡变化。动物与游客采用面向镜头的平面插画，不能绕到背后观察模型。入口增加了一只迎宾熊猫。[园林和游客图集及提示词](art/walk-prompts.md)记录了这次使用的素材。可参阅[早期插图提示词](art/prompts.md)。词条包括通用名称和具体物种，叫声和喂食是游戏模拟。游园路线与演出均为虚构设计。

国内选材参考了[北京动物园](https://gygl.beijing.gov.cn/dwjj/dwjj_zsdw/201911/t20191129_728906.html)、[上海野生动物园](https://english.shanghai.gov.cn/en-ScenicSpots/20231205/ac82911b43d14df989ef083d558475b9.html)和[广州长隆](https://www.chimelong.com/group/about/)。秦岭四宝选材参考[陕西省林业局资料](https://lyj.shaanxi.gov.cn/stwh/sxgjgy/202503/P020250318356509668353.pdf#page=19)。海外动物和游线参考了[新加坡动物园导览图](https://www.mandai.com/content/dam/mandai/singapore-zoo/park-map/sz-en-map.pdf)、[上野动物园](https://www.tokyo-zoo.net/en/ueno/about/index.html)及[圣地亚哥动物园的动物资料](https://animals.sandiegozoo.org/animals)。

## 数据和声音

字词进度及相册只保存在当前设备的浏览器里，不会跨设备同步。更换浏览器、访问地址或切换离线版后，记录可能分开保存。两种语言均使用合成语音，无法解码时尝试使用设备的语音朗读。拍照只截取游戏画面。手动快门不需要摄像头或麦克风。声音快门需要浏览器许可，局域网 HTTP 页面上可能无法使用。获准后仅在本机检测音量，最长约 8 秒，不保存录音，不评估发音。

## 修改和验证

在该项目目录使用 Node.js 20 或更新版本和 Python 3。安装与测试命令如下。

```sh
npm ci
npm test
npm run build
npm run dev
```

在 Mac 上运行 `npm run package` 生成各平台发布包。需要构建机联网下载官方 Electron 运行时，或通过 `ZOO_ELECTRON_ZIPS` 指定包含运行时 ZIP 与官方 SHA 校验表的本地目录。

运行 npm run tablet 可启动平板入口。网页版从 dist/play 加载资源，两种语言的语音包分别在首次使用时加载。编辑后运行 npm run build 并刷新页面即可。

园路数据在 src/data.js 与 src/trails.js。src/map.js 和 src/walk.js 分别绘制俯瞰和步行画面。src/world.js 管理镜头和移动，src/maze.js 生成可达路线，src/explore.js 和 src/wayfinding.js 管理选路与提示。

长卷绘制在 src/scroll.js、src/panorama.js 和 src/riverside.js。动物原画由 src/frames.js 定义切片范围，src/wildlife.js 负责绘制。学习内容在 src/data.js、src/story.js、src/literacy.js 和 src/language.js。语音保存在 src/voice.json 和 src/phones.json。增加词条后，在装有 Samantha 和 Tingting 语音的 macOS 上运行 node speech-build.js 补充录音，然后重新构建。正常构建无需合成语音。

历史版保存在 previous/spring-2d.html、previous/2d.html 和 previous/3d.html。
