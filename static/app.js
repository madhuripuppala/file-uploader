const uploadBtn = document.getElementById('uploadBtn')
const fileInput = document.getElementById('fileInput')
const uploadResult = document.getElementById('uploadResult')

const searchBtn = document.getElementById('searchBtn')
const searchQ = document.getElementById('searchQ')
const searchResult = document.getElementById('searchResult')

const fileList = document.getElementById('fileList')

function formatBytes(bytes){
  if(bytes === 0) return '0 B'
  const sizes = ['B','KB','MB','GB','TB']
  const i = Math.floor(Math.log(bytes)/Math.log(1024))
  return (bytes/Math.pow(1024,i)).toFixed(i?1:0) + ' ' + sizes[i]
}

function formatDate(iso){
  if(!iso) return ''
  try{
    const d = new Date(iso)
    return d.toLocaleString()
  }catch(e){
    return iso
  }
}

function setStatus(el, text, isError = false){
  el.textContent = text
  el.style.color = isError ? 'crimson' : ''
}

async function refreshFileList(){
  fileList.textContent = 'Loading...'
  try{
    const res = await fetch('/list')
    const data = await res.json()
    fileList.innerHTML = ''
    if(!data.files || data.files.length === 0){
      fileList.textContent = 'No files uploaded'
      return
    }
    for(const f of data.files){
      const li = document.createElement('li')
      const left = document.createElement('div')
      left.style.display = 'flex'
      left.style.flexDirection = 'column'
      const name = document.createElement('strong')
      name.textContent = f.filename
      const meta = document.createElement('small')
      meta.textContent = `${formatBytes(f.size||0)} • ${formatDate(f.mtime||'')}`
      left.appendChild(name)
      left.appendChild(meta)

      const right = document.createElement('div')
      const a = document.createElement('a')
      a.href = '/download/' + encodeURIComponent(f.filename)
      a.textContent = 'download'
      a.target = '_blank'
      right.appendChild(a)

      li.appendChild(left)
      li.appendChild(right)
      fileList.appendChild(li)
    }
  }catch(err){
    fileList.textContent = 'Error loading list'
  }
}

uploadBtn.addEventListener('click', async () => {
  if (!fileInput.files.length) return alert('pick a file')
  const file = fileInput.files[0]
  const fd = new FormData()
  fd.append('file', file)

  setStatus(uploadResult, 'Uploading...')
  try{
    const res = await fetch('/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (!res.ok) {
      setStatus(uploadResult, 'Error: ' + (data.detail || JSON.stringify(data)), true)
      return
    }
    uploadResult.innerHTML = `Uploaded: ${data.filename} <a href="/download/${encodeURIComponent(data.filename)}" target="_blank">download</a>`
    // refresh file list
    refreshFileList()
  }catch(err){
    setStatus(uploadResult, 'Upload failed', true)
  }
})

searchBtn.addEventListener('click', async () => {
  const q = searchQ.value.trim()
  if (!q) return alert('enter filename')
  setStatus(searchResult, 'Searching...')
  try{
    const res = await fetch('/search?q=' + encodeURIComponent(q))
    const data = await res.json()
    searchResult.textContent = JSON.stringify(data, null, 2)
  }catch(err){
    setStatus(searchResult, 'Search failed', true)
  }
})

// initial load
refreshFileList()
