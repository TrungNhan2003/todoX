import React, { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router';
import api from '@/lib/axios';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle, Mail } from 'lucide-react';

const EmailVerifyPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('');
  const [resending, setResending] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      setStatus('error');
      setMessage('Token xác thực không được cung cấp');
      return;
    }

    const verifyEmail = async () => {
      try {
        const response = await api.get('/auth/verify-email', {
          params: { token },
        });

        console.log('✅ Full response:', response.data);
        
        // Backend returns: { statusCode, response: { success, message, data } }
        const backendResponse = response.data.response;
        
        setStatus('success');
        setMessage(backendResponse?.message || 'Xác thực thành công!');
        
        // backendResponse.data contains the user object
        setEmail(backendResponse?.data?.email || '');

        // Auto redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } catch (error) {
        console.error('❌ Verification error:', error.response?.data);
        setStatus('error');
        setMessage(
          error.response?.data?.response?.message || 'Xác thực thất bại. Token có thể đã hết hạn hoặc không hợp lệ.'
        );
      }
    };

    verifyEmail();
  }, []); // Empty array to prevent double execution in React strict mode

  const handleResend = async () => {
    const emailInput = prompt('Vui lòng nhập email của bạn:');
    if (!emailInput) return;

    setResending(true);
    try {
      await api.post('/auth/resend-verification', {
        email: emailInput,
      });
      setMessage('Email xác thực đã được gửi lại. Vui lòng kiểm tra hộp thư.');
      setEmail(emailInput);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Không thể gửi lại email xác thực.');
    }
    setResending(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-pink-50">
      <Card className="w-full max-w-md p-8 space-y-6 bg-white shadow-xl">
        <div className="text-center space-y-4">
          {status === 'loading' && (
            <>
              <Loader2 className="w-16 h-16 mx-auto text-blue-500 animate-spin" />
              <h1 className="text-2xl font-bold text-gray-900">Đang xác thực...</h1>
              <p className="text-gray-600">Vui lòng chờ trong giây lát.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircle className="w-16 h-16 mx-auto text-green-500" />
              <h1 className="text-2xl font-bold text-gray-900">Xác thực thành công! 🎉</h1>
              <p className="text-gray-600">{message}</p>
              <p className="text-sm text-gray-500">
                Đang chuyển đến trang đăng nhập...
              </p>
            </>
          )}

          {status === 'error' && (
            <>
              <XCircle className="w-16 h-16 mx-auto text-red-500" />
              <h1 className="text-2xl font-bold text-gray-900">Xác thực thất bại</h1>
              <p className="text-gray-600">{message}</p>
              <Button
                variant="outline"
                onClick={handleResend}
                disabled={resending}
                className="mt-4"
              >
                {resending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang gửi lại...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    Gửi lại email xác thực
                  </>
                )}
              </Button>
            </>
          )}
        </div>

        <div className="text-center">
          <Link
            to="/login"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Quay lại trang đăng nhập
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default EmailVerifyPage;
