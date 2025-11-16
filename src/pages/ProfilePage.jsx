import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import userService from '@/services/userService';
import locationService from '@/services/locationService';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

const formatDateForInput = (value) => {
  if (!value) return '';
  if (typeof value === 'string') {
    return value.length > 10 ? value.split('T')[0] : value;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

const ProfilePage = () => {
  const { token, logout } = useAuth();
  const [userData, setUserData] = useState(null);

  const [personalForm, setPersonalForm] = useState({
    fullName: '',
    dateOfBirth: '',
    email: '',
    phoneNumber: '',
  });

  const [addressForm, setAddressForm] = useState({
    streetAddress: '',
    provinceId: '',
    wardId: '',
  });

  const [accountForm, setAccountForm] = useState({
    newPassword: '',
  });

  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [isEditingAccount, setIsEditingAccount] = useState(false);
  const [savingSection, setSavingSection] = useState(null);

  const loadWards = async (provinceId) => {
    if (!provinceId) {
      setWards([]);
      return;
    }
    try {
      const wardsData = await locationService.getWardsByProvinceId(provinceId);
      setWards(wardsData);
    } catch (err) {
      console.error('Failed to fetch wards:', err);
      toast.error('Không thể tải danh sách phường/xã.');
    }
  };

  const setPersonalFormFromProfile = (profile) => {
    setPersonalForm({
      fullName: profile?.fullName || '',
      dateOfBirth: formatDateForInput(profile?.dateOfBirth),
      email: profile?.email || '',
      phoneNumber: profile?.phoneNumber || '',
    });
  };

  const setAddressFormFromProfile = async (profile) => {
    const provinceId = profile?.provinceId || '';
    setAddressForm({
      streetAddress: profile?.address || '',
      provinceId,
      wardId: profile?.ward || '',
    });
    await loadWards(provinceId);
  };

  const resetAccountForm = () => {
    setAccountForm({ newPassword: '' });
  };

  const buildUpdatePayload = (overrides = {}) => ({
    email: personalForm.email,
    fullName: personalForm.fullName,
    dateOfBirth: personalForm.dateOfBirth || null,
    phoneNumber: personalForm.phoneNumber,
    address: addressForm.streetAddress,
    ward: addressForm.wardId || null,
    newPassword: '',
    ...overrides,
  });

  const handleUpdateError = (err, fallbackMessage = 'Không thể cập nhật thông tin.') => {
    console.error(fallbackMessage, err);
    const apiMessage = err?.response?.data?.message;
    toast.error(apiMessage || fallbackMessage);
    if (err?.response?.status === 401) {
      logout();
    }
  };

  const fetchInitialData = async () => {
    if (!token) {
      setInitialLoading(false);
      setError('Bạn cần đăng nhập để xem trang này.');
      return;
    }

    try {
      setInitialLoading(true);
      const [profileData, provincesData] = await Promise.all([
        userService.getProfile(token),
        locationService.getProvinces(),
      ]);

      setUserData(profileData);
      setProvinces(provincesData);
      setPersonalFormFromProfile(profileData);
      await setAddressFormFromProfile(profileData);
      resetAccountForm();
    } catch (err) {
      handleUpdateError(err, 'Không thể tải dữ liệu hồ sơ.');
      setError('Không thể tải dữ liệu hồ sơ.');
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const refreshProfile = async () => {
    if (!token) return;
    const updatedProfile = await userService.getProfile(token);
    setUserData(updatedProfile);
    setPersonalFormFromProfile(updatedProfile);
    await setAddressFormFromProfile(updatedProfile);
    resetAccountForm();
  };

  const handlePersonalSubmit = async () => {
    if (!token) {
      toast.error('Phiên đăng nhập đã hết hạn.');
      return;
    }

    setSavingSection('personal');
    try {
      const payload = buildUpdatePayload();
      await userService.updateProfile(payload, token);
      toast.success('Cập nhật thông tin cá nhân thành công!');
      await refreshProfile();
      setIsEditingPersonal(false);
    } catch (err) {
      handleUpdateError(err);
    } finally {
      setSavingSection(null);
    }
  };

  const handleAddressSubmit = async () => {
    if (!token) {
      toast.error('Phiên đăng nhập đã hết hạn.');
      return;
    }

    setSavingSection('address');
    try {
      const payload = buildUpdatePayload({
        address: addressForm.streetAddress,
        ward: addressForm.wardId || null,
      });
      await userService.updateProfile(payload, token);
      toast.success('Cập nhật địa chỉ thành công!');
      await refreshProfile();
      setIsEditingAddress(false);
    } catch (err) {
      handleUpdateError(err);
    } finally {
      setSavingSection(null);
    }
  };

  const handleAccountSubmit = async () => {
    if (!token) {
      toast.error('Phiên đăng nhập đã hết hạn.');
      return;
    }

    if (!accountForm.newPassword.trim()) {
      toast.error('Vui lòng nhập mật khẩu mới.');
      return;
    }

    setSavingSection('account');
    try {
      const payload = buildUpdatePayload({ newPassword: accountForm.newPassword.trim() });
      await userService.updateProfile(payload, token);
      toast.success('Cập nhật mật khẩu thành công!');
      await refreshProfile();
      setIsEditingAccount(false);
    } catch (err) {
      handleUpdateError(err);
    } finally {
      setSavingSection(null);
    }
  };

  const handlePersonalChange = (event) => {
    const { id, value } = event.target;
    setPersonalForm((prev) => ({ ...prev, [id]: value }));
  };

  const handleAddressInputChange = (event) => {
    const { id, value } = event.target;
    setAddressForm((prev) => ({ ...prev, [id]: value }));
  };

  const handleProvinceChange = async (provinceId) => {
    setAddressForm((prev) => ({ ...prev, provinceId, wardId: '' }));
    await loadWards(provinceId);
  };

  const handleWardChange = (value) => {
    setAddressForm((prev) => ({ ...prev, wardId: value }));
  };

  const handleAccountChange = (event) => {
    const { value } = event.target;
    setAccountForm({ newPassword: value });
  };

  const handleAccountSaveClick = (event) => {
    if (!accountForm.newPassword.trim()) {
      event.preventDefault();
      toast.error('Vui lòng nhập mật khẩu mới.');
    }
  };

  const handleCancelPersonal = () => {
    if (!userData) return;
    setPersonalFormFromProfile(userData);
    setIsEditingPersonal(false);
  };

  const handleCancelAddress = async () => {
    if (!userData) return;
    await setAddressFormFromProfile(userData);
    setIsEditingAddress(false);
  };

  const handleCancelAccount = () => {
    resetAccountForm();
    setIsEditingAccount(false);
  };

  if (initialLoading && !userData) {
    return <div className="container mx-auto p-4">Đang tải thông tin...</div>;
  }

  if (error) {
    return <div className="container mx-auto p-4 text-red-500">{error}</div>;
  }

  if (!userData) {
    return <div className="container mx-auto p-4">Không có dữ liệu hồ sơ.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-semibold mb-6">Thông tin tài khoản</h1>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card className="flex h-full flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Thông tin cá nhân</CardTitle>
              <CardDescription>Họ tên, ngày sinh, email và số điện thoại</CardDescription>
            </div>
            {!isEditingPersonal && (
              <Button variant="outline" size="sm" onClick={() => setIsEditingPersonal(true)}>
                Sửa
              </Button>
            )}
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
            <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Họ tên</Label>
                  <Input
                    id="fullName"
                    value={personalForm.fullName}
                    onChange={handlePersonalChange}
                    disabled={!isEditingPersonal}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Ngày sinh</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={personalForm.dateOfBirth}
                    onChange={handlePersonalChange}
                    disabled={!isEditingPersonal}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={personalForm.email}
                    onChange={handlePersonalChange}
                    disabled={!isEditingPersonal}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber">Số điện thoại</Label>
                  <Input
                    id="phoneNumber"
                    value={personalForm.phoneNumber}
                    onChange={handlePersonalChange}
                    disabled={!isEditingPersonal}
                  />
                </div>
              </div>

              {isEditingPersonal && (
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={handleCancelPersonal}>
                    Hủy
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button type="button" disabled={savingSection === 'personal'}>
                        {savingSection === 'personal' ? 'Đang lưu...' : 'Lưu'}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận cập nhật</AlertDialogTitle>
                        <AlertDialogDescription>
                          Bạn có chắc chắn muốn lưu thay đổi thông tin cá nhân?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction onClick={handlePersonalSubmit} disabled={savingSection === 'personal'}>
                          Xác nhận
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Địa chỉ</CardTitle>
                <CardDescription>Địa chỉ liên hệ, phường/xã và tỉnh/thành phố</CardDescription>
              </div>
              {!isEditingAddress && (
                <Button variant="outline" size="sm" onClick={() => setIsEditingAddress(true)}>
                  Sửa
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="streetAddress">Địa chỉ (Số nhà, tên đường)</Label>
                    <Input
                      id="streetAddress"
                      value={addressForm.streetAddress}
                      onChange={handleAddressInputChange}
                      disabled={!isEditingAddress}
                    />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="province">Tỉnh/Thành phố</Label>
                      <Select
                        value={addressForm.provinceId}
                        onValueChange={handleProvinceChange}
                        disabled={!isEditingAddress}
                      >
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
                    <div className="space-y-2">
                      <Label htmlFor="ward">Phường/Xã</Label>
                      <Select
                        value={addressForm.wardId}
                        onValueChange={handleWardChange}
                        disabled={!isEditingAddress || wards.length === 0}
                      >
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
                  </div>
                </div>

                {isEditingAddress && (
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={handleCancelAddress}>
                      Hủy
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button type="button" disabled={savingSection === 'address'}>
                          {savingSection === 'address' ? 'Đang lưu...' : 'Lưu'}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Xác nhận cập nhật</AlertDialogTitle>
                          <AlertDialogDescription>
                            Bạn có chắc chắn muốn lưu thay đổi địa chỉ liên hệ?
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Hủy</AlertDialogCancel>
                          <AlertDialogAction onClick={handleAddressSubmit} disabled={savingSection === 'address'}>
                            Xác nhận
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Tài khoản</CardTitle>
                <CardDescription>Thông tin đăng nhập và thay đổi mật khẩu</CardDescription>
              </div>
              {!isEditingAccount && (
                <Button variant="outline" size="sm" onClick={() => setIsEditingAccount(true)}>
                  Sửa
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="username">Tên đăng nhập</Label>
                    <Input id="username" value={userData.username} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="displayPassword">Mật khẩu</Label>
                    <Input id="displayPassword" type="password" value="••••••••" disabled />
                  </div>
                  {isEditingAccount && (
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="newPassword">Mật khẩu mới</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        value={accountForm.newPassword}
                        onChange={handleAccountChange}
                        placeholder="Nhập mật khẩu mới"
                      />
                    </div>
                  )}
                </div>

                {isEditingAccount && (
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={handleCancelAccount}>
                      Hủy
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          type="button"
                          disabled={savingSection === 'account'}
                          onClick={handleAccountSaveClick}
                        >
                          {savingSection === 'account' ? 'Đang lưu...' : 'Lưu'}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Xác nhận cập nhật</AlertDialogTitle>
                          <AlertDialogDescription>
                            Bạn có chắc chắn muốn cập nhật mật khẩu?
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Hủy</AlertDialogCancel>
                          <AlertDialogAction onClick={handleAccountSubmit} disabled={savingSection === 'account'}>
                            Xác nhận
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
