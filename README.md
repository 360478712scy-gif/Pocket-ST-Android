# 口袋酒馆 · Pocket ST

简体中文、单机运行的 Android 客户端，基于 [SillyTavern 1.19.0](https://github.com/SillyTavern/SillyTavern/tree/06bde939fb1e9c4c8d8641d810f0a916b5bce127) 的非官方修改版。APK 自带本地服务，手机无需另装 Termux 或连接电脑。公开版的书架初始为空。

**[下载最新版 APK](https://github.com/360478712scy-gif/Pocket-ST-Android/releases/latest/download/Pocket-ST-arm64.apk)** · [更新记录和 SHA-256](https://github.com/360478712scy-gif/Pocket-ST-Android/releases/latest)

## 开始使用

1. 使用 Android 11 及以上的 ARM64 手机，更新 Android System WebView，建议预留至少 1 GB 空间。首次打开需等待本地文件解压。
2. 填入可信的 HTTPS 中转站地址和 API Key。中转必须兼容 OpenAI Chat Completions 并提供 `gemini-4-hydrogen`。支持域名、含版本号的地址和完整的 /chat/completions 地址。自定义路径填到版本号。首次保存只校验格式，发送消息时才调用模型。
3. 在书架上点「选择文件」或「导入」。可多选 PNG、JSON 或 CHARX 角色卡。请保留卡片原文件，截图和被压缩过的普通图片可能丢失角色数据。
4. 轻触封面，按卡片说明开始。部分开场菜单、角色状态栏和变量更新依赖卡片脚本或外部网站。先确认卡片来源，再决定是否启用脚本。可从右上角「…」重新管理。
5. 点「预设」搜索并开关条目，默认使用 v0.86 和日本轻小说文风。可导入包含 prompts 和 prompt_order 的 ST 聊天补全 JSON。自选预设导入提示词及其顺序，不导入地址、模型和第三方执行脚本。
6. 点「…」选择开场、更改称呼、重新生成、查看历史或整理记忆。

## 更新

点书架下方「获取更新」或访问上面的下载链接。下载 APK 后打开并同意 Android 的覆盖安装提示。请保留旧应用，卸载或清除数据会丢失本机存档。同一签名的更新使用原来的书架和聊天目录。系统不会静默安装更新。

## 记忆与隐私

未归档消息达到 24 层，或扣除最近 8 层后的内容达到 24000 字符时，在普通发送前用同一个模型进行滚动总结。手动总结保留最近 4 层。总结成功后，旧楼层从常规聊天请求和当前显示中移出，原文仍能在「故事记忆」中查看。失败时保留原文，下次重试。摘要也消耗额度。超长世界书、额外脚本、单条回复上限以及中转限制仍可能造成截断。

密钥保存在应用私有目录，不随安装包分发。模型请求和摘要会发到所填中转。卡片的脚本、正则、模板和外部资源可能读取对话、修改数据或发起网络请求。只导入可信文件，首次使用大型前端卡请保持联网。用户仍应自行备份重要数据。

## 构建与发布

使用 macOS、JDK 21、Node.js 24、Python 3、Android SDK Platform 36 和 Build Tools 36.1.0。首次执行需要 Git、npm、curl、tar、zip 和网络。

```sh
bash bootstrap.sh
node mock.mjs
node test-cards.mjs
python3 verify.py
```

如有官方 ST 本地 Git 仓库，可用 ST_REPO 指定。bootstrap.sh 取固定提交，下载并核对 Termux 依赖，编译前端和本地服务。Termux 旧包被替换时，可按 deps/native.json 提供的校验值将对应 deb 放到 build 目录并按软件包名命名。后续只改界面时可用 bash build.sh。输出为 build/Pocket.apk。首次构建生成独立签名，保存在用户的 .android/st-pocket 目录。请私下备份并沿用签名，切勿提交私钥。

发布新版本时提高 AndroidManifest.xml 的 versionCode，更新 versionName 和界面的版本号，运行以上检查并在设备试装。将同一签名的发布包命名为 Pocket-ST-arm64.apk，连同 SHA256SUMS 上传到新的正式 GitHub Release。保持资源名不变可沿用同一个更新链接。

## 组成与许可

本项目对 SillyTavern 的循环服务、移动界面、预设、归档和导入做了修改，修改日期为 2026-12-15。项目代码按 AGPL-3.0 提供，详见 LICENSE。第三方组件、预设及资源分别遵循各作者许可。

- [酒馆助手 4.12.1](https://github.com/N0VI028/JS-Slash-Runner) 使用 [PolyForm Noncommercial 1.0.0](extras/JS-Slash-Runner/LICENSE)，请注意非商业使用条件。
- [提示词模板 1.17.9](https://github.com/zonde306/ST-Prompt-Template) 见 [插件许可](extras/ST-Prompt-Template/LICENSE)。
- [MagVarUpdate](https://github.com/MagicalAstrogy/MagVarUpdate) 使用 cdf8630 构建，依赖清单位于 deps。常用前端依赖的来源见 extras/urls.json，阅读样式针对移动端深色界面做了调整。
- v0.86 取提示词、排序、格式和正则，默认开启日轻。不加载附带的请求改写脚本、日志上传和第三方预设管理器。
- Android 运行库来自 [Termux](https://github.com/termux/termux-packages)，版本和散列见 deps/native.json。
