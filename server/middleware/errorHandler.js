// 统一错误处理中间件
export function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err.message || err);

  const status = err.status || 500;
  const message = err.message || '服务器内部错误';

  res.status(status).json({
    success: false,
    data: null,
    message,
    error: err.code || 'INTERNAL_ERROR'
  });
}

// 包装 async 路由，自动捕获异常
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
