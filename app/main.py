from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from .bst import BST
import datetime

app = FastAPI()

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# mount static frontend
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")

bst = BST()


def _file_metadata(path: Path) -> dict:
    st = path.stat()
    return {
        "filename": path.name,
        "path": str(path),
        "size": st.st_size,
        "mtime": datetime.datetime.fromtimestamp(st.st_mtime).isoformat(),
    }


@app.on_event("startup")
def load_existing_files():
    # populate BST from any files already in uploads/
    for p in sorted(UPLOAD_DIR.iterdir()):
        if p.is_file():
            bst.insert(p.name, _file_metadata(p))


@app.get("/", response_class=HTMLResponse)
async def index():
    html_path = BASE_DIR / "static" / "index.html"
    return html_path.read_text()


@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    # save file
    dest = UPLOAD_DIR / file.filename
    if dest.exists():
        raise HTTPException(status_code=400, detail="File already exists")
    content = await file.read()
    dest.write_bytes(content)

    # insert into BST by filename with metadata
    meta = _file_metadata(dest)
    bst.insert(file.filename, meta)

    return meta


@app.get("/search")
async def search(q: str):
    node = bst.search(q)
    if not node:
        return {"found": False}
    return {"found": True, "file": node.value}


@app.get("/list")
async def list_files():
    # in-order traversal to return a sorted list of files
    items = []

    def inorder(n):
        if not n:
            return
        inorder(n.left)
        items.append(n.value)
        inorder(n.right)

    inorder(bst.root)
    return {"files": items}


@app.get("/download/{filename}")
async def download(filename: str):
    dest = UPLOAD_DIR / filename
    if not dest.exists():
        raise HTTPException(status_code=404, detail="Not found")
    return FileResponse(dest)
