# 口袋酒馆 · Pocket ST

简体中文、单机运行的 Android 客户端，基于 [SillyTavern 1.19.0](https://github.com/SillyTavern/SillyTavern/tree/06bde939fb1e9c4c8d8641d810f0a916b5bce127) 的非官方修改版。APK 自带本地服务，手机无需另装 Termux 或连接电脑。公开版的书架初始为空。

**[下载最新版 APK](https://github.com/360478712scy-gif/Pocket-ST-Android/releases/latest/download/Pocket-ST-arm64.apk)** · [更新记录和 SHA-256](https://github.com/360478712scy-gif/Pocket-ST-Android/releases/latest)

## 开始使用

1. 使用 Android 11 及以上的 ARM64 手机，更新 Android System WebView，建议预留至少 1 GB 空间。首次打开需等待本地文件解压。
2. 选择「Vertex AI」只需填写 [Google Cloud 快捷模式密钥](https://docs.cloud.google.com/gemini-enterprise-agent-platform/reference/express-mode/api-reference)，直连 Google 的 Gemini 4H。也可选择「中转站」并填入可信的 HTTPS 地址和 API Key。中转必须兼容 OpenAI Chat Completions 并提供 `gemini-4-hydrogen`。支持域名、含版本号的地址和完整的 /chat/completions 地址。自定义路径填到版本号。首次保存只校验格式，发送消息时才调用模型。
3. 在书架上点「选择文件」或「导入」。可多选 PNG、JSON 或 CHARX 角色卡。请保留卡片原文件，截图和被压缩过的普通图片可能丢失角色数据。
4. 轻触封面，按卡片说明开始。部分开场菜单、角色状态栏和变量更新依赖卡片脚本或外部网站。先确认卡片来源，再决定是否启用脚本。可从右上角「…」重新管理。
5. 点「预设」搜索并开关条目，默认使用 v0.86 和日本轻小说文风。可导入包含 prompts 和 prompt_order 的 ST 聊天补全 JSON。自选预设导入提示词及其顺序，不导入地址、模型和第三方执行脚本。
6. 点「…」选择开场、更改称呼、重新生成、查看历史或整理记忆。

## 管理角色卡和存档

- 在书架点封面右上方的垃圾桶，确认后只把卡片文件移到回收站。点击书架下方的「回收站」可恢复原文件。若同名文件已存在，恢复会中止。永久删除无法撤销，保留的聊天需要能匹配原文件名的卡片才能再次打开。
- 聊天右上角「… → 新建对话」另开一局，原有进度可从「历史对话」找回。「卡片设置 · 世界书」可以搜索和切换角色书里的条目。保存后只影响当前对话后续的请求，关键词和触发条件仍然生效，未清除历史消息和已生成的摘要。
- 部分含分线设定的卡会显示「纯爱救赎 · 新开一局」。原生分线版使用卡中的人设和开场，支持的经典版使用独立改编。新开局会过滤冲突人设和附带的旧记录，保留原存档。
- 如果只看到开场占位符，检查「… → 卡片脚本」。只对信任的卡片启用脚本。可在「… → 重新加载本卡」重试。外部图片和未缓存的脚本可能需要网络。

## 更新

v0.4.0 及更早版本需要最后一次手动下载上面的 APK 并覆盖安装。请保留旧应用，卸载或清除数据会丢失本机存档。全新安装时书架为空，同签名覆盖更新沿用原来的书架和聊天目录。

从 v0.5.0 起，每次冷启动时在后台向 GitHub 查询最新正式版。更新请求不含 API 密钥、聊天或卡片。点「立即更新」下载 APK，客户端核对大小、SHA-256、包名、版本和签名后打开安卓安装界面。首次可能需要允许「口袋酒馆」安装应用。最后一步由你确认。下载可取消，网络不可用时仍可打开书架。手动检查可点书架底部「检查更新」。

## 正文显示

当预设的 `<now_plot>` 和卡片的 `<content>` 嵌套时，优先使用卡片的正文排版。显示修复不改写原始消息。若正文面板仍为空，可点聊天右上角「… → 查看上一条正文 · 纯文字」。仅能读取已经保存在正文标记里的文字，无法补回服务端未发送的内容。

## 记忆与隐私

未归档消息达到 24 层，或扣除最近 8 层后的内容达到 24000 字符时，在普通发送前用同一个模型进行滚动总结。手动总结保留最近 4 层。总结成功后，旧楼层从常规聊天请求和当前显示中移出，原文仍能在「故事记忆」中查看。失败时保留原文，下次重试。摘要也消耗额度。超长世界书、额外脚本、单条回复上限以及中转限制仍可能造成截断。

两种连接各自保留一把密钥，存放在应用私有目录，不随安装包分发。聊天和总结只发往当前选定的服务，失败时不会切换线路。更换中转地址时需要重新输入密钥。卡片的脚本、正则、模板和外部资源可能读取对话、修改数据或发起网络请求。只导入可信文件，首次使用大型前端卡请保持联网。用户仍应自行备份重要数据。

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
