import requests
import re
import sys
from urllib.parse import urlparse, parse_qs

def get_id_from_input(input_str):
    """
    Extract file_id from URL or return the input string if it looks like an ID.
    """
    input_str = input_str.strip()
    
    # Try parsing URL parameters
    parsed_url = urlparse(input_str)
    query_params = parse_qs(parsed_url.query)
    
    if 'id' in query_params:
        return query_params['id'][0]
    if 'file_id' in query_params:
        return query_params['file_id'][0]
        
    # If it's a simple alphanumeric string, assume it's the ID
    if re.match(r'^[a-zA-Z0-9]+$', input_str) and len(input_str) > 5:
        return input_str
        
    return None

def fetch_real_url(file_id):
    """
    Fetch the real OSS URL from the API.
    """
    api_url = "https://pvugjvjimp.health-h5.xiaoban365.com/api/file_trace/file_url"
    params = {
        "file_id": file_id
    }
    
    print(f"[*] Requesting API for File ID: {file_id}...")
    try:
        # Note: This API seems to be public or checks headers lightly, but adding a User-Agent is good practice.
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
        response = requests.get(api_url, params=params, headers=headers, timeout=10)
        response.raise_for_status()
        
        data = response.json()
        
        if data.get("success") and data.get("url"):
            return data["url"]
        else:
            print(f"[!] API returned error: {data}")
            return None
            
    except Exception as e:
        print(f"[!] Error fetching URL: {e}")
        return None

def download_file(url, output_filename=None):
    """
    Download the file from the given URL.
    """
    print(f"[*] Downloading file from: {url[:60]}...")
    
    try:
        response = requests.get(url, stream=True)
        response.raise_for_status()
        
        # Try to guess filename from URL or Content-Disposition if output_filename not provided
        if not output_filename:
            # Simple heuristic: last part of path before query params
            parsed = urlparse(url)
            path = parsed.path
            name = path.split('/')[-1]
            if not name:
                name = "downloaded_file.pdf"
            output_filename = name
            
        print(f"[*] Saving to: {output_filename}")
        
        with open(output_filename, 'wb') as f:
            for chunk in response.iter_content(chunk_size=8192):
                f.write(chunk)
                
        print("[+] Download complete!")
        
    except Exception as e:
        print(f"[!] Download failed: {e}")

def main():
    if len(sys.argv) < 2:
        print("Usage: python download_pdf.py <url_or_id> [output_filename]")
        print("Example: python download_pdf.py 'https://.../preview_pdf?id=... '")
        return

    input_str = sys.argv[1]
    output_filename = sys.argv[2] if len(sys.argv) > 2 else None
    
    file_id = get_id_from_input(input_str)
    
    if not file_id:
        print("[!] Could not parse File ID from input.")
        return
        
    real_url = fetch_real_url(file_id)
    
    if real_url:
        print(f"[+] Real URL found: {real_url}")
        download_file(real_url, output_filename)
    else:
        print("[!] Failed to retrieve download URL.")

if __name__ == "__main__":
    main()
