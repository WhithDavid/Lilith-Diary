# 莉莉丝的恶作剧日记

一款可离线游玩的 3D 角色互动游戏。在午夜茶会里识破谎言，在复仇夜躲开蝙蝠，和莉莉丝一起写下《第十三针》的结局。

**[下载最新版本](https://github.com/WhithDavid/Lilith-Diary/releases/latest)**　·　[玩家说明](game/README.md)　·　[开发手册与变更履历](莉莉丝游戏开发手册.md)

打开发布页，在 **Assets** 中下载 HTML 文件，用支持 WebGL 的 Chrome 或 Edge 打开。移动或替换游戏前，在问号菜单里导出 JSON 存档。仓库为私有，下载需要登录有权限的 GitHub 账号。

![原装和七套新造型](game/checks/v3-check.png)

## 版本档案

| 版本 | 内容 | 离线游戏 | 源码 |
|---|---|---|---|
| 3.0 · 第十三针 | 四章三结局、成长、七套立体服装和中文短语音 | [下载](https://github.com/WhithDavid/Lilith-Diary/releases/tag/v3.0.0) | [v3.0.0](https://github.com/WhithDavid/Lilith-Diary/tree/v3.0.0) |
| 2.0 · 复仇夜 | 五档茶会、十五种机关、无尽挑战与复仇夜 | [下载](https://github.com/WhithDavid/Lilith-Diary/releases/tag/v2.0.0) | [v2.0.0](https://github.com/WhithDavid/Lilith-Diary/tree/v2.0.0) |
| 1.0 · 初次见面 | 角色互动、茶会、恶作剧、礼物与日记 | [下载](https://github.com/WhithDavid/Lilith-Diary/releases/tag/v1.0.0) | [v1.0.0](https://github.com/WhithDavid/Lilith-Diary/tree/v1.0.0) |

## 本地开发

在根目录使用 Node.js 24 和 sharp 0.35.6。模型、语音和美术资源均在源码中，普通构建无需重新生成。

```sh
npm install --no-save --package-lock=false sharp@0.35.6
node game/tea-test.cjs
node game/build.cjs
```

构建生成 `Lilith-Diary.html`。源码按 Git 标签保存，离线成品随 GitHub Release 发布。更新和回退步骤见[发布流程](莉莉丝游戏开发手册.md#github)。Three.js 的许可见 [LICENSE-three.txt](src/LICENSE-three.txt)。
