const API_BASE = "https://pvugjvjimp.health-h5.xiaoban365.com/api/file_trace/file_url";

document.getElementById('extractBtn').addEventListener('click', handleExtraction);
document.getElementById('parseJsonBtn').addEventListener('click', handleManualJson);

function getIdFromInput(input) {
    input = input.trim();
    // 如果包含 ?id= 或 &id=
    const urlMatch = input.match(/[?&]id=([^&]+)/);
    if (urlMatch) {
        return urlMatch[1];
    }
    // 如果包含 file_id=
    const urlMatch2 = input.match(/[?&]file_id=([^&]+)/);
    if (urlMatch2) {
        return urlMatch2[1];
    }
    // 假设用户只输入了 ID，简单判断长度和字符
    if (/^[a-zA-Z0-9]+$/.test(input) && input.length > 5) {
        return input;
    }
    return null;
}

async function handleExtraction() {
    // 重置 UI
    document.getElementById('manualMode').style.display = 'none';
    document.getElementById('preview-area').style.display = 'none';

    const input = document.getElementById('inputString').value;
    const fileId = getIdFromInput(input);

    if (!fileId) {
        alert("无法识别 ID。请确保粘贴了完整的链接或正确的 ID。");
        return;
    }

    const apiUrl = `${API_BASE}?file_id=${fileId}`;
    
    // 显示加载状态
    const btn = document.getElementById('extractBtn');
    const originalText = btn.innerText;
    btn.innerText = "请求中...";
    btn.disabled = true;

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error("Network response was not ok");
        const data = await response.json();
        processSuccess(data);
    } catch (error) {
        // 发生错误，很可能是 CORS
        console.error("Fetch failed, likely CORS:", error);
        showManualMode(apiUrl);
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
    }
}

function showManualMode(apiUrl) {
    const manualDiv = document.getElementById('manualMode');
    const apiLink = document.getElementById('apiLinkTarget');
    apiLink.href = apiUrl;
    manualDiv.style.display = 'block';
}

function handleManualJson() {
    const jsonStr = document.getElementById('jsonInput').value;
    try {
        // 尝试直接解析 JSON
        const data = JSON.parse(jsonStr);
        processSuccess(data);
    } catch (e) {
        // 如果用户只粘贴了 URL，也尝试处理
        if (jsonStr.startsWith("http")) {
            renderResult(jsonStr);
        } else {
            alert("无法解析 JSON。请确保复制了完整的 API 返回内容。");
        }
    }
}

function processSuccess(data) {
    if (data && data.url) {
        renderResult(data.url);
    } else {
        alert("获取失败: 返回数据中没有 url 字段。可能链接已过期或 ID 错误。");
    }
}

function renderResult(url) {
    document.getElementById('preview-area').style.display = 'block';
    document.getElementById('manualMode').style.display = 'none';
    
    document.getElementById('resultUrl').value = url;
    document.getElementById('downloadBtn').href = url;
    document.getElementById('pdfFrame').src = url;
}

function copyUrl() {
    const copyText = document.getElementById("resultUrl");
    copyText.select();
    copyText.setSelectionRange(0, 99999); 
    navigator.clipboard.writeText(copyText.value);
    alert("链接已复制!");
}