import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import userService from '@/services/userService';
import locationService from '@/services/locationService';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

const ProfilePage = () => {
    const { currentUser, token, logout } = useAuth();
    const [userData, setUserData] = useState(null);
    const [formData, setFormData] = useState({
        email: '',
        fullName: '',
        dateOfBirth: '',
        phoneNumber: '',
        streetAddress: '',
        newPassword: '',
    });
    const [provinces, setProvinces] = useState([]);
    const [wards, setWards] = useState([]);
    const [selectedProvinceId, setSelectedProvinceId] = useState('');
    const [selectedWardId, setSelectedWardId] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchInitialData = async () => {
            if (!token) {
                setLoading(false);
                setError('No authentication token found.');
                return;
            }
            try {
                setLoading(true);
                const [profileData, provincesData] = await Promise.all([
                    userService.getProfile(token),
                    locationService.getProvinces()
                ]);

                setUserData(profileData);
                setProvinces(provincesData);

                setFormData({
                    email: profileData.email || '',
                    fullName: profileData.fullName || '',
                    dateOfBirth: profileData.dateOfBirth ? new Date(profileData.dateOfBirth).toISOString().split('T')[0] : '',
                    phoneNumber: profileData.phoneNumber || '',
                    streetAddress: profileData.address || '',
                    newPassword: '',
                });

                // If provinceId exists, fetch its wards and then set both province and ward
                if (profileData.provinceId) {
                    setSelectedProvinceId(profileData.provinceId);
                    const wardsData = await locationService.getWardsByProvinceId(profileData.provinceId);
                    setWards(wardsData);
                    if (profileData.ward) {
                        setSelectedWardId(profileData.ward);
                    }
                }

            } catch (err) {
                console.error('Failed to fetch initial data:', err);
                setError('Failed to load profile data.');
                if (err.response && err.response.status === 401) {
                    logout();
                }
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, [token, logout]);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [id]: value,
        }));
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

    const handleSave = async (e) => {
        e.preventDefault();
        if (!token || !currentUser) {
            toast.error('Authentication required.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const updatePayload = {
                email: formData.email,
                fullName: formData.fullName,
                dateOfBirth: formData.dateOfBirth || null,
                phoneNumber: formData.phoneNumber,
                address: formData.streetAddress,
                ward: selectedWardId,
                newPassword: formData.newPassword,
            };

            await userService.updateProfile(updatePayload, token);
            toast.success('Cập nhật thông tin thành công!', {
                style: {
                    borderColor: 'green',
                },
            });
            setIsEditing(false);
            const updatedData = await userService.getProfile(token);
            setUserData(updatedData);
            setFormData((prev) => ({
                ...prev,
                newPassword: '',
                streetAddress: updatedData.address || '',
            }));
            if (updatedData.provinceId) {
                setSelectedProvinceId(updatedData.provinceId);
                const wardsData = await locationService.getWardsByProvinceId(updatedData.provinceId);
                setWards(wardsData);
                if (updatedData.ward) {
                    setSelectedWardId(updatedData.ward);
                }
            }

        } catch (err) {
            console.error('Failed to update profile:', err);
            setError('Failed to update profile.');
            toast.error('Failed to update profile.');
            if (err.response && err.response.status === 401) {
                logout();
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading && !userData) { // Only show initial loading screen
        return <div className="container mx-auto p-4">Đang tải thông tin...</div>;
    }

    if (error) {
        return <div className="container mx-auto p-4 text-red-500">Lỗi: {error}</div>;
    }

    if (!userData) {
        return <div className="container mx-auto p-4">Không có dữ liệu hồ sơ.</div>;
    }

    return (
        <div className="container mx-auto p-4">
            <Card className="w-full max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="text-2xl">Thông tin cá nhân</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSave}>
                        <div className="space-y-4">
                            {/* Personal Information Section */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="fullName" className="mb-2">Họ tên</Label>
                                    <Input
                                        id="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="dateOfBirth" className="mb-2">Ngày sinh</Label>
                                    <Input
                                        id="dateOfBirth"
                                        type="date"
                                        value={formData.dateOfBirth}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="email" className="mb-2">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="phoneNumber" className="mb-2">Số điện thoại</Label>
                                    <Input
                                        id="phoneNumber"
                                        value={formData.phoneNumber}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <Label htmlFor="streetAddress" className="mb-2">Địa chỉ (Số nhà, tên đường)</Label>
                                    <Input
                                        id="streetAddress"
                                        value={formData.streetAddress}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="province" className="mb-2">Tỉnh/Thành phố</Label>
                                    <Select
                                        onValueChange={handleProvinceChange}
                                        value={selectedProvinceId}
                                        disabled={!isEditing}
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
                                <div>
                                    <Label htmlFor="ward" className="mb-2">Phường/Xã</Label>
                                    <Select
                                        onValueChange={handleWardChange}
                                        value={selectedWardId}
                                        disabled={!isEditing || wards.length === 0}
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

                            <Separator />

                            {/* Account Information Section */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="username" className="mb-2">Tên đăng nhập</Label>
                                    <Input id="username" value={userData.username} disabled />
                                </div>
                                 <div>
                                    <Label htmlFor="displayPassword" className="mb-2">Mật khẩu</Label>
                                    <Input id="displayPassword" type="password" value="••••••••" disabled />
                                </div>
                                {isEditing && (
                                    <div className="md:col-span-2">
                                        <Label htmlFor="newPassword" className="mb-2">Mật khẩu mới (không bắt buộc)</Label>
                                        <Input
                                            id="newPassword"
                                            type="text"
                                            value={formData.newPassword}
                                            onChange={handleChange}
                                            placeholder="Để trống nếu không đổi"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 mt-6">
                            {!isEditing ? (
                                <Button type="button" onClick={() => setIsEditing(true)}>
                                    Sửa thông tin
                                </Button>
                            ) : (
                                <>
                                    <Button type="button" variant="outline" onClick={() => {
                                        setIsEditing(false);
                                        // Reset form data to original user data if cancelling
                                        setFormData({
                                            email: userData.email || '',
                                            fullName: userData.fullName || '',
                                            dateOfBirth: userData.dateOfBirth ? new Date(userData.dateOfBirth).toISOString().split('T')[0] : '',
                                            phoneNumber: userData.phoneNumber || '',
                                            streetAddress: userData.address || '',
                                            newPassword: '',
                                        });
                                        if (userData.provinceId) {
                                           setSelectedProvinceId(userData.provinceId);
                                        }
                                        if (userData.ward) {
                                            setSelectedWardId(userData.ward);
                                        }
                                    }}>
                                        Hủy
                                    </Button>
                                    <Button type="submit" disabled={loading}>
                                        {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                                    </Button>
                                </>
                            )}
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};

export default ProfilePage;
