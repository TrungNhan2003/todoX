import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Mail } from 'lucide-react';

const RegisterPage = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await register(email, password, fullName);

    if (result.success) {
      setRegistered(true);
    }

    setLoading(false);
  };

  if (registered) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-pink-50">
        <Card className="w-full max-w-md p-8 space-y-6 bg-white shadow-xl">
          <div className="space-y-4 text-center">
            <Mail className="w-16 h-16 mx-auto text-blue-500" />
            <h1 className="text-2xl font-bold text-gray-900">Kiểm tra email của bạn</h1>
            <p className="text-gray-600">
              Chúng tôi đã gửi một email xác thực đến <strong>{email}</strong>. 
              Vui lòng nhấp vào liên kết trong email để kích hoạt tài khoản.
            </p>
            <div className="space-y-2">
              <p className="text-sm text-gray-500">
                Sau khi xác thực, bạn có thể đăng nhập.
              </p>
              <Button
                variant="outline"
                onClick={() => navigate('/login')}
                className="w-full"
              >
                Đến trang đăng nhập
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-pink-50">
      <Card className="w-full max-w-md p-8 space-y-6 bg-white shadow-xl">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold text-gray-900">TodoX</h1>
          <p className="text-gray-600">Tạo tài khoản mới</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700" htmlFor="fullName">
              Họ và tên
            </label>
            <Input
              id="fullName"
              type="text"
              placeholder="Nguyễn Văn A"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700" htmlFor="email">
              Email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700" htmlFor="password">
              Mật khẩu
            </label>
            <Input
              id="password"
              type="password"
              placeholder="Ít nhất 8 ký tự và có 1 số"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              pattern="(?=.*\d).*"
              title="Mật khẩu phải có ít nhất 8 ký tự và chứa ít nhất 1 số"
              className="h-12"
            />
            <p className="text-xs text-muted-foreground">
              Mật khẩu phải có ít nhất 8 ký tự và chứa ít nhất 1 số (ví dụ: Test1234)
            </p>
          </div>

          <Button
            type="submit"
            variant="gradient"
            size="lg"
            className="w-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Đang đăng ký...
              </>
            ) : (
              'Đăng ký'
            )}
          </Button>
        </form>

        <p className="text-sm text-center text-gray-600">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-medium text-blue-600 hover:text-blue-700">
            Đăng nhập
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default RegisterPage;
