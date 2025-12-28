// Membership Form Component
import { useState } from 'react';
import axios from 'axios';
import './styles.css';

function MembershipForm() {
  const [formData, setFormData] = useState({
    full_name: '',
    mobile_no: '',
    email: '',
    gender: '',
    dob: '',
    address: '',
    emergency_contact: '',
  });

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation functions
  const validateFullName = (name) => {
    if (!name.trim()) return 'Full name is required';
    if (name.trim().length < 2) return 'Full name must be at least 2 characters';
    if (!/^[a-zA-Z\s]+$/.test(name)) return 'Full name can only contain letters and spaces';
    return '';
  };

  const validateMobile = (mobile) => {
    if (!mobile) return 'Mobile number is required';
    if (!/^\d{10}$/.test(mobile)) return 'Mobile number must be exactly 10 digits';
    return '';
  };

  const validateEmail = (email) => {
    if (!email) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Invalid email format';
    return '';
  };

  const validateDOB = (dob) => {
    if (!dob) return 'Date of birth is required';
    const dobDate = new Date(dob);
    const today = new Date();
    if (dobDate >= today) return 'Date of birth must be in the past';
    return '';
  };

  const validateAddress = (address) => {
    if (!address.trim()) return 'Address is required';
    if (address.trim().length < 10) return 'Address must be at least 10 characters';
    return '';
  };

  const validateEmergencyContact = (contact) => {
    if (!contact) return 'Emergency contact is required';
    if (!/^\d{10}$/.test(contact)) return 'Emergency contact must be exactly 10 digits';
    return '';
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field when user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    setMessage({ type: '', text: '' });
  };

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        setErrors(prev => ({
          ...prev,
          profile_photo: 'Only JPG, JPEG, and PNG images are allowed'
        }));
        return;
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({
          ...prev,
          profile_photo: 'Image size must be less than 5MB'
        }));
        return;
      }

      setProfilePhoto(file);
      setErrors(prev => ({
        ...prev,
        profile_photo: ''
      }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Validate all fields
  const validateForm = () => {
    const newErrors = {};

    newErrors.full_name = validateFullName(formData.full_name);
    newErrors.mobile_no = validateMobile(formData.mobile_no);
    newErrors.email = validateEmail(formData.email);
    if (!formData.gender) newErrors.gender = 'Gender is required';
    newErrors.dob = validateDOB(formData.dob);
    newErrors.address = validateAddress(formData.address);
    newErrors.emergency_contact = validateEmergencyContact(formData.emergency_contact);

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== '');
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!validateForm()) {
      setMessage({ type: 'error', text: 'Please fix the errors in the form' });
      return;
    }

    setIsSubmitting(true);

    try {
      // Create FormData for file upload
      const submitData = new FormData();
      Object.keys(formData).forEach(key => {
        submitData.append(key, formData[key]);
      });
      if (profilePhoto) {
        submitData.append('profile_photo', profilePhoto);
      }

      // Submit to backend
      const response = await axios.post('/api/members', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setMessage({ 
          type: 'success', 
          text: `Registration successful! Your Member ID is: ${response.data.data.member_id}` 
        });
        
        // Reset form
        setFormData({
          full_name: '',
          mobile_no: '',
          email: '',
          gender: '',
          dob: '',
          address: '',
          emergency_contact: '',
        });
        setProfilePhoto(null);
        setPhotoPreview(null);
        setErrors({});
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-wrapper">
        <h1>Gym Membership Registration</h1>
        
        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="membership-form">
          <div className="form-group">
            <label htmlFor="full_name">Full Name *</label>
            <input
              type="text"
              id="full_name"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              className={errors.full_name ? 'error' : ''}
            />
            {errors.full_name && <span className="error-text">{errors.full_name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="mobile_no">Mobile Number *</label>
            <input
              type="text"
              id="mobile_no"
              name="mobile_no"
              value={formData.mobile_no}
              onChange={handleChange}
              maxLength="10"
              className={errors.mobile_no ? 'error' : ''}
            />
            {errors.mobile_no && <span className="error-text">{errors.mobile_no}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? 'error' : ''}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="gender">Gender *</label>
            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className={errors.gender ? 'error' : ''}
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            {errors.gender && <span className="error-text">{errors.gender}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="dob">Date of Birth *</label>
            <input
              type="date"
              id="dob"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              className={errors.dob ? 'error' : ''}
            />
            {errors.dob && <span className="error-text">{errors.dob}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="address">Address *</label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows="3"
              className={errors.address ? 'error' : ''}
            ></textarea>
            {errors.address && <span className="error-text">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="emergency_contact">Emergency Contact *</label>
            <input
              type="text"
              id="emergency_contact"
              name="emergency_contact"
              value={formData.emergency_contact}
              onChange={handleChange}
              maxLength="10"
              className={errors.emergency_contact ? 'error' : ''}
            />
            {errors.emergency_contact && <span className="error-text">{errors.emergency_contact}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="profile_photo">Profile Photo (Optional)</label>
            <input
              type="file"
              id="profile_photo"
              name="profile_photo"
              accept="image/jpeg,image/jpg,image/png"
              onChange={handleFileChange}
              className={errors.profile_photo ? 'error' : ''}
            />
            {errors.profile_photo && <span className="error-text">{errors.profile_photo}</span>}
            {photoPreview && (
              <div className="photo-preview">
                <img src={photoPreview} alt="Preview" />
              </div>
            )}
          </div>

          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Register'}
          </button>
        </form>

        <div className="admin-link">
          <a href="/admin/login">Admin Login</a>
        </div>
      </div>
    </div>
  );
}

export default MembershipForm;

