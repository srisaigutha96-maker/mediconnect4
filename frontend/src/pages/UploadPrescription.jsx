import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { uploadPrescription } from '../services/pharmacistService';
import { validateFile } from '../utils/fileUploadUtils';
import './Auth.css';

const UploadPrescription = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const formRef = useRef(null);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        console.log('File input changed');
        const selectedFile = e.target.files[0];
        console.log('Selected file:', selectedFile);
        
        if (selectedFile) {
            // Validate file
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf'];
            const maxSize = 5 * 1024 * 1024; // 5MB
            const validation = validateFile(selectedFile, allowedTypes, maxSize);
            console.log('File validation result:', validation);
            
            if (!validation.isValid) {
                setError(validation.error);
                return;
            }

            setFile(selectedFile);
            setError('');
            
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('Form submitted');
        console.log('Event:', e);
        console.log('Current file:', file);
        
        if (!file) {
            setError('Please select a prescription file');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Create FormData to send the actual file
            const formData = new FormData();
            formData.append('prescriptionFile', file);
            console.log('FormData created with file:', file);
            console.log('FormData entries:');
            for (let pair of formData.entries()) {
                console.log(pair[0] + ': ' + pair[1]);
            }

            // Use the service function to upload prescription
            console.log('Calling uploadPrescription service');
            const response = await uploadPrescription(formData);
            console.log('Upload response received:', response);
            
            if (response.order) {
                alert('Prescription uploaded successfully!');
                navigate(`/view-order/${response.order._id}`);
            }
        } catch (err) {
            console.error('Error uploading prescription:', err);
            console.error('Error stack:', err.stack);
            setError(err.message || 'Failed to upload prescription. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleManualSubmit = () => {
        console.log('Manual submit button clicked');
        if (formRef.current) {
            console.log('Submitting form manually');
            formRef.current.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-form">
                <h2>Upload Prescription</h2>
                <p>Hello {user?.name}, please upload your prescription</p>
                
                {error && <div className="error-message">{error}</div>}
                
                <form ref={formRef} onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Prescription File (Image/PDF)</label>
                        <div 
                            className="file-upload-area"
                            onClick={() => document.getElementById('prescriptionInput').click()}
                            style={{
                                border: '2px dashed #3498db',
                                borderRadius: '8px',
                                padding: '2rem',
                                textAlign: 'center',
                                cursor: 'pointer',
                                backgroundColor: '#f8f9fa',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e3f2fd'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                        >
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📁</div>
                            <p style={{ margin: '0 0 0.5rem 0', fontWeight: '500', color: '#2c3e50' }}>
                                {file ? file.name : 'Click to upload prescription'}
                            </p>
                            <div className="file-hint">
                                Supported formats: JPEG, JPG, PNG, GIF, PDF (Max size: 5MB)
                            </div>
                        </div>
                        <input
                            id="prescriptionInput"
                            type="file"
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                            required
                        />
                    </div>
                    
                    {preview && (
                        <div className="file-preview">
                            <h4>Preview:</h4>
                            {file?.type?.startsWith('image/') ? (
                                <img src={preview} alt="Prescription preview" className="preview-image" />
                            ) : (
                                <div className="pdf-preview">
                                    <div className="pdf-icon">📄</div>
                                    <p>PDF File: {file.name}</p>
                                </div>
                            )}
                        </div>
                    )}
                    
                    {loading && (
                        <div className="upload-progress">
                            <div className="progress-text">Uploading...</div>
                        </div>
                    )}
                    
                    <button 
                        type="submit" 
                        className="btn btn-primary btn-block"
                        disabled={loading}
                    >
                        {loading ? 'Uploading...' : 'Upload Prescription'}
                    </button>
                    
                    {/* Manual submit button for debugging */}
                    <button 
                        type="button" 
                        className="btn btn-secondary btn-block"
                        onClick={handleManualSubmit}
                        style={{ marginTop: '10px' }}
                    >
                        Manual Submit (Debug)
                    </button>
                </form>
                
                <div className="auth-footer">
                    <p>Your prescription will be reviewed by our pharmacist team.</p>
                    <p className="note">Note: For security reasons, uploaded prescriptions are encrypted and stored securely.</p>
                </div>
            </div>
        </div>
    );
};

export default UploadPrescription;