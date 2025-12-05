import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './PatientAccount.css';

const PatientAccount = () => {
    const { user, updateUser } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || ''
    });

    const [addressData, setAddressData] = useState({
        street: user?.address?.street || '',
        city: user?.address?.city || '',
        state: user?.address?.state || '',
        zipCode: user?.address?.zipCode || ''
    });

    // Update form data when user context changes
    React.useEffect(() => {
        if (user) {
            setProfileData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || ''
            });
            setAddressData({
                street: user.address?.street || '',
                city: user.address?.city || '',
                state: user.address?.state || '',
                zipCode: user.address?.zipCode || ''
            });
        }
    }, [user]);

    const handleProfileChange = (e) => {
        setProfileData({
            ...profileData,
            [e.target.name]: e.target.value
        });
    };

    const handleAddressChange = (e) => {
        setAddressData({
            ...addressData,
            [e.target.name]: e.target.value
        });
    };

    const handleSave = async () => {
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            // Update profile
            const profileResponse = await axios.put('/api/users/profile', profileData);

            // Update address
            const addressResponse = await axios.put('/api/users/address', { address: addressData });

            if (updateUser) {
                updateUser(addressResponse.data.user);
            }
            setSuccess('Profile updated successfully!');
            setIsEditing(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const getUserInitial = () => {
        if (user?.name) {
            return user.name.charAt(0).toUpperCase();
        }
        return 'U';
    };

    const formatAddress = () => {
        if (!user?.address?.street) return 'No address added';
        const { street, city, state, zipCode } = user.address;
        return `${street}, ${city}, ${state} ${zipCode}`;
    };

    return (
        <div className="patient-account-page">
            <div className="profile-container">
                {error && <div className="error-banner">{error}</div>}
                {success && <div className="success-banner">{success}</div>}

                <div className="profile-card">
                    <div className="profile-header">
                        <h1>Patient Profile</h1>
                    </div>

                    <div className="profile-content">
                        <div className="profile-left">
                            {!isEditing ? (
                                <>
                                    <div className="info-item">
                                        <span className="info-label">Name:</span>
                                        <span className="info-value">{user?.name || 'Not set'}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Email:</span>
                                        <span className="info-value">{user?.email || 'Not set'}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Phone:</span>
                                        <span className="info-value">{user?.phone || 'Not added'}</span>
                                    </div>
                                </>
                            ) : (
                                <div className="edit-form-left">
                                    <div className="form-group-inline">
                                        <label>Name:</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={profileData.name}
                                            onChange={handleProfileChange}
                                            className="inline-input"
                                        />
                                    </div>
                                    <div className="form-group-inline">
                                        <label>Email:</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={profileData.email}
                                            disabled
                                            className="inline-input disabled"
                                        />
                                    </div>
                                    <div className="form-group-inline">
                                        <label>Phone:</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={profileData.phone}
                                            onChange={handleProfileChange}
                                            className="inline-input"
                                            placeholder="Phone number"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="profile-center">
                            <div className="profile-avatar-large">
                                {getUserInitial()}
                            </div>
                            <div className="profile-name-display">
                                {user?.name || 'User'}
                            </div>
                        </div>

                        <div className="profile-right">
                            {!isEditing ? (
                                <>
                                    <div className="info-item">
                                        <span className="info-label">Patient ID:</span>
                                        <span className="info-value">{user?.id?.substring(0, 10) || 'N/A'}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Role:</span>
                                        <span className="info-value capitalize">{user?.role || 'Patient'}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Address:</span>
                                        <span className="info-value">{formatAddress()}</span>
                                    </div>
                                </>
                            ) : (
                                <div className="edit-form-right">
                                    <div className="form-group-inline">
                                        <label>Street:</label>
                                        <input
                                            type="text"
                                            name="street"
                                            value={addressData.street}
                                            onChange={handleAddressChange}
                                            className="inline-input"
                                            placeholder="Street address"
                                        />
                                    </div>
                                    <div className="form-group-inline">
                                        <label>City:</label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={addressData.city}
                                            onChange={handleAddressChange}
                                            className="inline-input"
                                            placeholder="City"
                                        />
                                    </div>
                                    <div className="form-group-inline">
                                        <label>State:</label>
                                        <input
                                            type="text"
                                            name="state"
                                            value={addressData.state}
                                            onChange={handleAddressChange}
                                            className="inline-input"
                                            placeholder="State"
                                        />
                                    </div>
                                    <div className="form-group-inline">
                                        <label>ZIP:</label>
                                        <input
                                            type="text"
                                            name="zipCode"
                                            value={addressData.zipCode}
                                            onChange={handleAddressChange}
                                            className="inline-input"
                                            placeholder="ZIP Code"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="profile-actions">
                        {!isEditing ? (
                            <button className="btn-edit" onClick={() => setIsEditing(true)}>
                                Edit Profile
                            </button>
                        ) : (
                            <>
                                <button
                                    className="btn-save"
                                    onClick={handleSave}
                                    disabled={loading}
                                >
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                                <button
                                    className="btn-cancel"
                                    onClick={() => {
                                        setIsEditing(false);
                                        setError('');
                                        setSuccess('');
                                    }}
                                >
                                    Cancel
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientAccount;
