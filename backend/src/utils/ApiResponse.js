/**
 * Standard API response wrapper
 * Ensures consistent response format across all endpoints
 */
export class ApiResponse {
  constructor(success, message, data = null, meta = null) {
    this.success = success;
    this.message = message;
    this.data = data;
    this.meta = meta;
    this.timestamp = new Date().toISOString();
  }

  /**
   * Success response (200-299)
   */
  static ok(message, data = null, meta = null, statusCode = 200) {
    const response = new ApiResponse(true, message, data, meta);
    return { statusCode, response };
  }

  /**
   * Created response (201)
   */
  static created(message, data = null) {
    return ApiResponse.ok(message, data, null, 201);
  }

  /**
   * No content response (204)
   */
  static noContent() {
    return { statusCode: 204, response: null };
  }

  /**
   * Error response
   */
  static error(message, statusCode = 400, data = null) {
    const response = new ApiResponse(false, message, data);
    return { statusCode, response };
  }

  /**
   * Paginated response
   */
  static paginated(message, data, pagination) {
    return ApiResponse.ok(message, data, { pagination });
  }
}

export default ApiResponse;
