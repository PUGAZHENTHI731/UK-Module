// Admin Panel Component - View all members
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './styles.css';

function AdminPanel() {
  const [members, setMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Check authentication and load members
  useEffect(() => {
    const checkAuthAndLoadMembers = async () => {
      try {
        // Check if logged in
        const authResponse = await axios.get('/api/auth/check', {
          withCredentials: true
        });
        if (!authResponse.data.isLoggedIn) {
          navigate('/admin/login');
          return;
        }

        // Load members
        const membersResponse = await axios.get('/api/members', {
          withCredentials: true
        });

        if (membersResponse.data.success) {
          setMembers(membersResponse.data.data);
          setFilteredMembers(membersResponse.data.data);
        }
      } catch (error) {
        if (error.response?.status === 401) {
          navigate('/admin/login');
        } else {
          setError('Failed to load members. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthAndLoadMembers();
  }, [navigate]);

  // Filter members based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredMembers(members);
    } else {
      const search = searchTerm.toLowerCase();
      const filtered = members.filter(member => 
        member.full_name.toLowerCase().includes(search) ||
        member.email.toLowerCase().includes(search) ||
        member.mobile_no.includes(search) ||
        member.member_id.toLowerCase().includes(search)
      );
      setFilteredMembers(filtered);
    }
  }, [searchTerm, members]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout', {}, { withCredentials: true });
      navigate('/admin/login');
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/admin/login');
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (isLoading) {
    return (
      <div className="admin-panel">
        <div className="loading">Loading members...</div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>Gym Members Admin Panel</h1>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>

      {error && (
        <div className="message error">
          {error}
        </div>
      )}

      <div className="admin-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, email, mobile, or member ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="member-count">
          Showing {filteredMembers.length} of {members.length} members
        </div>
      </div>

      {filteredMembers.length === 0 ? (
        <div className="no-members">
          {searchTerm ? 'No members found matching your search.' : 'No members registered yet.'}
        </div>
      ) : (
        <div className="members-table-container">
          <table className="members-table">
            <thead>
              <tr>
                <th>Member ID</th>
                <th>Photo</th>
                <th>Full Name</th>
                <th>Mobile</th>
                <th>Email</th>
                <th>Gender</th>
                <th>DOB</th>
                <th>Address</th>
                <th>Emergency Contact</th>
                <th>Join Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map(member => (
                <tr key={member.member_id}>
                  <td>{member.member_id}</td>
                  <td>
                    {member.profile_photo ? (
                      <img 
                        src={`/uploads/${member.profile_photo}`}
                        alt={member.full_name}
                        className="member-photo"
                      />
                    ) : (
                      <div className="no-photo">No Photo</div>
                    )}
                  </td>
                  <td>{member.full_name}</td>
                  <td>{member.mobile_no}</td>
                  <td>{member.email}</td>
                  <td>{member.gender}</td>
                  <td>{formatDate(member.dob)}</td>
                  <td className="address-cell">{member.address}</td>
                  <td>{member.emergency_contact}</td>
                  <td>{formatDate(member.join_date)}</td>
                  <td>
                    <span className={`status-badge ${member.status}`}>
                      {member.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;

