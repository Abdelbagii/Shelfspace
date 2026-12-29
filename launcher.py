"""Windows launcher for the Shelfspace static app."""

import sys
import threading
import tkinter as tk
import urllib.request
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tkinter import messagebox

HOST = "127.0.0.1"
PORT = 8765
URL = f"http://{HOST}:{PORT}/"
ASSET_DIR = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
ASSETS = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/app.js": ("app.js", "text/javascript; charset=utf-8"),
    "/model.js": ("model.js", "text/javascript; charset=utf-8"),
    "/style.css": ("style.css", "text/css; charset=utf-8"),
}


class ShelfspaceHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        asset = ASSETS.get(self.path)
        if asset is None:
            self.send_error(404)
            return
        filename, content_type = asset
        try:
            content = (ASSET_DIR / filename).read_bytes()
        except OSError:
            self.send_error(500, "App file is missing")
            return
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(content)

    def log_message(self, _format, *_args):
        pass


def start_server():
    server = ThreadingHTTPServer((HOST, PORT), ShelfspaceHandler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server


def self_test():
    server = start_server()
    try:
        for path, (filename, content_type) in ASSETS.items():
            with urllib.request.urlopen(URL.rstrip("/") + path, timeout=5) as response:
                assert response.status == 200
                assert response.headers.get_content_type() == content_type.split(";")[0]
                assert response.read() == (ASSET_DIR / filename).read_bytes()
        print("Shelfspace launcher self-test passed.")
    finally:
        server.shutdown()
        server.server_close()


def main():
    if "--self-test" in sys.argv:
        self_test()
        return
    if "--gui-test" in sys.argv:
        root = tk.Tk()
        root.withdraw()
        root.after(100, root.destroy)
        root.mainloop()
        self_test()
        return

    root = tk.Tk()
    root.title("Shelfspace")
    root.geometry("360x210")
    root.resizable(False, False)
    root.configure(bg="#20242a")

    try:
        server = start_server()
    except OSError as error:
        root.withdraw()
        messagebox.showerror(
            "Shelfspace could not start",
            f"Could not start Shelfspace on {URL}\n\n{error}\n\n"
            "Close any other Shelfspace window and try again.",
        )
        root.destroy()
        return

    def close():
        server.shutdown()
        server.server_close()
        root.destroy()

    root.protocol("WM_DELETE_WINDOW", close)

    tk.Label(
        root, text="✳ shelfspace.", bg="#20242a", fg="#ffac86",
        font=("Segoe UI", 22, "bold"),
    ).pack(pady=(25, 8))
    tk.Label(
        root, text="Your collection is open in your browser.\nKeep this window open while you use it.",
        bg="#20242a", fg="#e5e6e3", font=("Segoe UI", 10), justify="center",
    ).pack(pady=(0, 17))
    buttons = tk.Frame(root, bg="#20242a")
    buttons.pack()
    tk.Button(
        buttons, text="Open Shelfspace", command=lambda: webbrowser.open(URL),
        bg="#f8d790", fg="#20242a", relief="flat", padx=12, pady=6,
        font=("Segoe UI", 9, "bold"),
    ).pack(side="left", padx=5)
    tk.Button(
        buttons, text="Exit", command=close,
        bg="#41474d", fg="white", relief="flat", padx=14, pady=6,
        font=("Segoe UI", 9),
    ).pack(side="left", padx=5)
    root.after(300, lambda: webbrowser.open(URL))
    root.mainloop()


if __name__ == "__main__":
    main()
