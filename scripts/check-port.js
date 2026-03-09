const net = require('net');

const port = Number(process.argv[2] || 0);
if (!port || port < 1 || port > 65535) {
  console.error('INVALID_PORT');
  process.exit(2);
}

const srv = net.createServer();
srv.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.log('USED');
    process.exit(1);
  } else {
    console.log('ERROR:' + e.code);
    process.exit(3);
  }
});
srv.listen(port, '127.0.0.1', () => {
  srv.close(() => {
    console.log('FREE');
    process.exit(0);
  });
});
