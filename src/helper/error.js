class BusinessError extends Error {
  constructor(message, code = 500) {
    super(message);
    this.code = code;
  }
}

class UnauthorizedError extends BusinessError {
  constructor(message = "Unauthorized") {
    super(message, 401);
  }
}

class ForbiddenError extends BusinessError {
  constructor(message = "Forbidden") {
    super(message, 403);
  }
  
}

// 客户端数据格式错误
class ClientError extends BusinessError {
  constructor(message = "Client Error") {
    super(message, 400);
  }
}


module.exports = {
  BusinessError,
  UnauthorizedError,
  ForbiddenError,
  ClientError
}