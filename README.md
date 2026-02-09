# 微伴助手 PDF 链接提取预览器

这是一个简单的工具集，用于从微伴助手的预览链接中提取真实的、无水印的 PDF（或图片）下载地址。

通常微伴助手（xiaoban365.com）分享的文件预览链接如下所示：
`https://pvugjvjimp.health-h5.xiaoban365.com/mobile/preview_pdf?id=xxxxxx...`

使用本工具，你可以通过该 ID 获取真实的阿里云 OSS 下载链接。

## 📂 项目结构

```
.
├── index.html          # 网页版入口
├── assets/
│   ├── css/
│   │   └── style.css   # 样式文件
│   └── js/
│       └── script.js   # 核心逻辑
├── download_pdf.py     # Python 命令行下载工具
└── README.md           # 说明文档
```

## 🚀 网页版使用

1. 打开 `index.html`。
2. 在输入框中粘贴包含 `id` 的预览链接（或直接粘贴 ID）。
3. 点击 **“提取并预览”**。
4. 如果遇到浏览器跨域（CORS）限制，工具会提示使用 **手动模式**：
    - 点击提供的 API 链接在浏览器新标签页打开。
    - 复制显示的 JSON 内容。
    - 粘贴回工具并解析。

## 🐍 Python 版使用

如果你有 Python 环境，可以直接使用脚本下载文件，无需担心跨域问题。

**依赖安装：**

```bash
pip install requests
```

**使用方法：**

```bash
# 自动通过 URL 提取 ID 并下载
python download_pdf.py "https://pvugjvjimp.health-h5.xiaoban365.com/mobile/preview_pdf?id=t7763thwygkyexseuma"

# 或者制定输出文件名
python download_pdf.py "t7763thwygkyexseuma" my_document.pdf
```

## 📖 技术原理

### 1. 核心参数
整个系统依赖于一个核心参数：`file_id`。
这个 ID 通常存在于预览 URL 的 query 参数中，例如 `?id=t7763thwygkyexseuma`。

### 2. 获取真实地址 API
通过分析微伴助手的网络请求，发现其通过以下接口获取真实文件地址：

- **接口地址**: `https://pvugjvjimp.health-h5.xiaoban365.com/api/file_trace/file_url`
- **请求方法**: `GET`
- **参数**: `file_id` (必需)

**示例请求：**
```http
GET /api/file_trace/file_url?file_id=t7763thwygkyexseuma HTTP/1.1
Host: pvugjvjimp.health-h5.xiaoban365.com
```

**示例响应：**
```json
{
    "status_code": 200,
    "status_message": "ok",
    "success": true,
    "url": "https://weibanzhushou-pri.oss-accelerate.aliyuncs.com/..."
}
```

响应中的 `url` 即为带签名的阿里云 OSS 下载地址。

### 3. OSS 签名链接
返回的 URL 通常带有 `Expires`, `OSSAccessKeyId`, 和 `Signature` 参数。这是一个有时效限制的私有读写链接。必须在 `Expires` 指定的时间戳之前访问，否则会失效。

## ⚠️ 免责声明

本工具仅供技术研究与学习使用。请勿用于抓取或下载未经授权的数据。使用本工具产生的任何后果由使用者自行承担。
