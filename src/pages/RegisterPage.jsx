import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from "sonner";
import { Spinner } from '@/components/ui/spinner';
import authService from '@/services/authService';
import locationService from '@/services/locationService';

function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    fullName: '',
    phoneNumber: '',
    streetAddress: '',
    dateOfBirth: ''
  });
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [selectedProvinceId, setSelectedProvinceId] = useState('');
  const [selectedWardId, setSelectedWardId] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const provincesData = await locationService.getProvinces();
        setProvinces(provincesData);
      } catch (err) {
        console.error('Failed to fetch provinces:', err);
        toast.error('Could not load provinces.');
      }
    };
    fetchProvinces();
  }, []);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleProvinceChange = async (provinceId) => {
    setSelectedProvinceId(provinceId);
    setSelectedWardId(''); // Reset ward when province changes
    setWards([]);
    if (provinceId) {
      try {
        const wardsData = await locationService.getWardsByProvinceId(provinceId);
        setWards(wardsData);
      } catch (err) {
        console.error('Failed to fetch wards:', err);
        toast.error('Could not load wards for the selected province.');
      }
    }
  };

  const handleWardChange = (value) => {
    setSelectedWardId(value);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const payload = {
        ...formData,
        ward: selectedWardId
      };
      await authService.register(payload);
      toast.success("Đăng ký thành công!", {
        duration: 2000,
        style: {
          borderColor: 'green',
        },
      });
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError('Tên đăng nhập hoặc email đã tồn tại.');
      console.error(err);
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen py-12">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">Đăng ký</CardTitle>
          <CardDescription>
            Tạo tài khoản mới của bạn.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleRegister}>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Personal Information */}
            <div className="grid gap-2">
              <Label htmlFor="fullName" className="mb-2">Họ và tên</Label>
              <Input id="fullName" placeholder="Nhập họ và tên" required onChange={handleChange} disabled={isLoading} value={formData.fullName} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dateOfBirth" className="mb-2">Ngày sinh</Label>
              <Input id="dateOfBirth" type="date" required onChange={handleChange} disabled={isLoading} value={formData.dateOfBirth} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email" className="mb-2">Email</Label>
              <Input id="email" type="email" placeholder="Nhập email" required onChange={handleChange} disabled={isLoading} value={formData.email} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phoneNumber" className="mb-2">Số điện thoại</Label>
              <Input id="phoneNumber" placeholder="Nhập số điện thoại" required onChange={handleChange} disabled={isLoading} value={formData.phoneNumber} />
            </div>
            <div className="md:col-span-2 grid gap-2">
              <Label htmlFor="streetAddress" className="mb-2">Địa chỉ (Số nhà, tên đường)</Label>
              <Input id="streetAddress" placeholder="Nhập địa chỉ" required onChange={handleChange} disabled={isLoading} value={formData.streetAddress} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="province" className="mb-2">Tỉnh/Thành phố</Label>
              <Select onValueChange={handleProvinceChange} value={selectedProvinceId} disabled={isLoading}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn Tỉnh/Thành phố" />
                </SelectTrigger>
                <SelectContent>
                  {provinces.map((province) => (
                    <SelectItem key={province.idTinhTp} value={province.idTinhTp}>
                      {province.tenTinhTp}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ward" className="mb-2">Phường/Xã</Label>
              <Select onValueChange={handleWardChange} value={selectedWardId} disabled={isLoading || wards.length === 0}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn Phường/Xã" />
                </SelectTrigger>
                <SelectContent>
                  {wards.map((ward) => (
                    <SelectItem key={ward.idPhuongXa} value={ward.idPhuongXa}>
                      {ward.tenPhuongXa}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Separator className="my-4" />
            </div>

            {/* Account Information */}
            <div className="grid gap-2">
              <Label htmlFor="username" className="mb-2">Tên đăng nhập</Label>
              <Input id="username" placeholder="Nhập tên đăng nhập" required onChange={handleChange} disabled={isLoading} value={formData.username} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password" className="mb-2">Mật khẩu</Label>
              <Input id="password" type="text" placeholder="Nhập mật khẩu" required onChange={handleChange} disabled={isLoading} value={formData.password} />
            </div>
            {error && <p className="text-red-500 text-sm md:col-span-2">{error}</p>}
          </CardContent>
          <CardFooter className="pt-4 flex flex-col items-center">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Đang đăng ký...
                </>
              ) : (
                'Đăng ký'
              )}
            </Button>
            <div className="mt-4 text-center text-sm">
              Đã có tài khoản?{" "}
              <Link to="/login" className="underline">
                Đăng nhập
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default RegisterPage;
