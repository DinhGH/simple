import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDirectory = path.join(__dirname, 'public');
const port = 3000;

// Mock data: API sẽ trả danh sách này cho giao diện.
const mockProducts = [
  { id: 1, name: 'Bàn phím cơ', category: 'Phụ kiện', price: 890000, icon: '⌨️' },
  { id: 2, name: 'Chuột không dây', category: 'Phụ kiện', price: 450000, icon: '🖱️' },
  { id: 3, name: 'Tai nghe Bluetooth', category: 'Âm thanh', price: 1250000, icon: '🎧' },
  { id: 4, name: 'Màn hình 24 inch', category: 'Màn hình', price: 3290000, icon: '🖥️' },
  { id: 5, name: 'Webcam Full HD', category: 'Phụ kiện', price: 760000, icon: '📷' },
  { id: 6, name: 'Loa mini', category: 'Âm thanh', price: 590000, icon: '🔊' }
];

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

function getContentType(filePath) {
  const extension = path.extname(filePath);
  const contentTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8'
  };

  return contentTypes[extension] || 'application/octet-stream';
}

async function serveStaticFile(response, pathname) {
  const requestedFile = pathname === '/' ? 'index.html' : pathname.slice(1);
  const filePath = path.resolve(publicDirectory, requestedFile);

  // Chặn truy cập ra ngoài thư mục public.
  if (!filePath.startsWith(path.resolve(publicDirectory))) {
    sendJson(response, 403, { message: 'Access denied' });
    return;
  }

  try {
    const file = await readFile(filePath);
    response.writeHead(200, { 'Content-Type': getContentType(filePath) });
    response.end(file);
  } catch {
    sendJson(response, 404, { message: 'Không tìm thấy trang' });
  }
}

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host}`);

  if (request.method === 'GET' && requestUrl.pathname === '/api/products') {
    sendJson(response, 200, {
      success: true,
      total: mockProducts.length,
      data: mockProducts
    });
    return;
  }

  if (request.method === 'GET') {
    await serveStaticFile(response, requestUrl.pathname);
    return;
  }

  sendJson(response, 405, { message: 'Method not allowed' });
});

server.listen(port, () => {
  console.log(`Simple JS project đang chạy tại http://localhost:${port}`);
});
