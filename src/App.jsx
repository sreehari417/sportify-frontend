import React, { useState, useEffect } from 'react';
import { Trophy, Trash2, Plus, X, Image as ImageIcon, Lock, LogOut, AlertCircle, ZoomIn, Mail, Phone, MapPin, Facebook, Twitter, Instagram } from 'lucide-react';
import logo from "./assets/logo.png";
import banner from "./assets/banner2.jpg";

// --- CONSTANTS ---
// Change this if your backend is running on a different port/URL
const API_URL = 'https://sportify-backend-159x.onrender.com/api/trophies';


export default function App() {
  // --- STATE ---
  const [trophies, setTrophies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Lightbox State
  const [selectedImage, setSelectedImage] = useState(null);
  
  // Form State
  const [password, setPassword] = useState('');
  const [newItem, setNewItem] = useState({ name: '', description: '', imageUrl: '' });
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- BOOTSTRAP & CUSTOM CSS INJECTION ---
  useEffect(() => {
    const link = document.createElement('link');
    link.href = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css";
    link.rel = "stylesheet";
    document.head.appendChild(link);

    // Custom CSS for Hover Effects & Lightbox
    const style = document.createElement('style');
    style.innerHTML = `
  .trophy-card {
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    cursor: pointer;
  }
  .trophy-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.15) !important;
  }
  .trophy-img-container {
    overflow: hidden;
    position: relative;
  }
  .trophy-img {
    transition: transform 0.5s ease;
  }
  .trophy-card:hover .trophy-img {
    transform: scale(1.05);
  }
  .hover-overlay {
    opacity: 0;
    transition: opacity 0.3s ease;
    background: rgba(0,0,0,0.3);
  }
  .trophy-card:hover .hover-overlay {
    opacity: 1;
  }
  .lightbox-overlay {
    background-color: rgba(0,0,0,0.9);
    backdrop-filter: blur(5px);
  }
  .secret-trigger {
    cursor: pointer;
    user-select: none;
  }
     .hero-banner-wrapper {
  display: flex;
  justify-content: center;
  margin: 20px 0 40px 0;
}

.hero-banner-img {
  height: 180px;
  width: 800px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.25);
}


  .footer-dark {
    background-color: #343a40;
    color: #f8f9fa;
  }
  .footer-dark a {
    color: #f8f9fa;
    text-decoration: none;
  }
  .footer-dark a:hover {
    color: #ffc107;
  }
  .logo-img {
    height: 40px;
    width: auto;
  }
`;

    document.head.appendChild(style);

    return () => {
      document.head.removeChild(link);
      document.head.removeChild(style);
    };
  }, []);

  // --- INITIAL DATA FETCH ---
  useEffect(() => {
    fetchTrophies();
  }, []);

  const fetchTrophies = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Backend unreachable');
      const data = await response.json();
      setTrophies(data);
      setDemoMode(false);
    } catch (error) {
      console.log("Backend not found, switching to Demo Mode.");
      setDemoMode(true);
      // Mock data for visual preview
      setTrophies([
        { _id: '1', name: 'Champions Cup', description: 'Gold plated winner cup', imageUrl: 'https://images.unsplash.com/photo-1533230588698-c9233155e81d?w=600&auto=format&fit=crop&q=60' },
        { _id: '2', name: 'MVP Plaque', description: 'Wooden base with silver finish', imageUrl: 'https://images.unsplash.com/photo-1614798368074-b4a1801264c3?w=600&auto=format&fit=crop&q=60' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // --- HANDLERS ---

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === 'sportify2025') {
      setIsAdmin(true);
      setShowLogin(false);
      setPassword('');
    } else {
      alert('Wrong password');
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 800000) {
        alert("File too large. Please use images under 1MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewItem({ ...newItem, imageUrl: reader.result });
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddTrophy = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (demoMode) {
      setTimeout(() => {
        const mockId = Math.random().toString(36).substr(2, 9);
        setTrophies([{ _id: mockId, ...newItem }, ...trophies]);
        setIsSubmitting(false);
        setShowAddModal(false);
        setNewItem({ name: '', description: '', imageUrl: '' });
        setImagePreview(null);
        alert("Added (Demo Mode)");
      }, 800);
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      });
      if (response.ok) {
        fetchTrophies();
        setShowAddModal(false);
        setNewItem({ name: '', description: '', imageUrl: '' });
        setImagePreview(null);
      }
    } catch (error) {
      console.error("Error adding trophy:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation(); // Prevent opening lightbox
    if (!confirm("Are you sure?")) return;

    if (demoMode) {
      setTrophies(trophies.filter(t => t._id !== id));
      return;
    }

    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      fetchTrophies();
    } catch (error) {
      console.error("Error deleting:", error);
    }
  };

  // --- RENDER ---
  return (
    <div className="bg-light min-vh-100 d-flex flex-column font-sans position-relative">
      
      {/* NAVBAR */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
        <div className="container">
          <a className="navbar-brand d-flex align-items-center gap-2" href="#">
            <img src={logo} alt="Trophy Shop Logo" className="logo-img" />

            <span className="fw-bold">Sportify</span>
          </a>
          
          <div className="d-flex align-items-center gap-3">
            {demoMode && (
              <span className="badge bg-danger-subtle text-danger-emphasis d-none d-md-inline-block">
                <AlertCircle size={12} className="me-1 inline" /> 
                Demo Mode
              </span>
            )}
            
            {isAdmin && (
              <div className="d-flex gap-2">
                <span className="badge bg-success-subtle text-success-emphasis d-flex align-items-center px-3">
                  ADMIN MODE
                </span>
                <button className="btn btn-dark btn-sm rounded-pill px-3" onClick={() => setShowAddModal(true)}>
                  <Plus size={16} className="me-1" /> Add
                </button>
                <button className="btn btn-outline-secondary btn-sm rounded-circle p-2" onClick={() => setIsAdmin(false)} title="Logout">
                  <LogOut size={16} />
                </button>
              </div>
            )}
            {/* Login button removed - accessed via footer secret */}
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <div className="flex-grow-1">
        
    {/* Hero Section */}
{!isAdmin && trophies.length > 0 && (
  <div className="hero-banner-wrapper">
    <img 
      src={banner} 
      alt="Sportify Trophy Hub Banner" 
      className="hero-banner-img" 
    />
  </div>
)}




        <div className="container py-5">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : trophies.length === 0 ? (
            <div className="text-center py-5">
              <div className="mb-3 text-muted"><ImageIcon size={48} /></div>
              <h3>No trophies yet</h3>
              {isAdmin && <p>Click "Add" to get started.</p>}
            </div>
          ) : (
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
              {trophies.map((trophy) => (
                <div key={trophy._id} className="col">
                  <div 
                    className="card h-100 border-0 shadow-sm trophy-card"
                    onClick={() => setSelectedImage(trophy.imageUrl)}
                  >
                    <div className="card-img-top bg-light position-relative trophy-img-container" style={{ height: '250px' }}>
                      {trophy.imageUrl ? (
                        <img src={trophy.imageUrl} className="w-100 h-100 object-fit-cover trophy-img" alt={trophy.name} />
                      ) : (
                        <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                          <ImageIcon />
                        </div>
                      )}
                      
                      {/* Hover Overlay with Zoom Icon */}
                      <div className="hover-overlay position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center">
                        <div className="bg-white rounded-circle p-3 text-dark shadow">
                          <ZoomIn size={24} />
                        </div>
                      </div>

                      {isAdmin && (
                        <button 
                          className="btn btn-danger btn-sm position-absolute top-0 end-0 m-2 shadow z-2"
                          onClick={(e) => handleDelete(e, trophy._id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    <div className="card-body">
                      <h5 className="card-title fw-bold">{trophy.name}</h5>
                      <p className="card-text text-muted small">{trophy.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FOOTER */}
      <footer className="footer-dark py-5 mt-auto">
        <div className="container">
          <div className="row">
            <div className="col-md-4 mb-4 mb-md-0">
              <h5 className="fw-bold mb-3">Contact Us</h5>
              <ul className="list-unstyled">
                <li className="mb-2"><a href="mailto:info@trophyshop.com"><Mail size={16} className="me-2" /> sportifysports@gmail.com</a></li>
                <li><a href="tel:+11234567890"><Phone size={16} className="me-2" />+91 9207674124</a></li>
              </ul>
            </div>
            <div className="col-md-4 mb-4 mb-md-0">
              <h5 className="fw-bold mb-3">Visit Us</h5>
              <p><MapPin size={16} className="me-2" />Eruthuvazhikkal Complex Near Dhanalakshmi Bank<br className="ms-4" />Pallam,Udma. Pin:671319</p>
            </div>
            <div className="col-md-4">
              <h5 className="fw-bold mb-3">Follow Us</h5>
              <div className="d-flex gap-3">
                {/* <a href="#"><Facebook size={24} /></a>
                <a href="#"><Twitter size={24} /></a> */}
                <a href="https://www.instagram.com/sportify_sportstore?igsh=NWpqNGRsMzFha290"><Instagram size={24} /></a>
              </div>
            </div>
          </div>
          <div className="text-center mt-4 pt-4 border-top border-secondary">
            <p className="mb-0 small">
              {/* SECRET TRIGGER: Click the copyright symbol */}
              <span 
                className="secret-trigger fw-bold"
                onClick={() => !isAdmin && setShowLogin(true)}
                title="Copyright"
              >
                &copy;
              </span> 
              {' '}2025 SPORTIFY. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* --- LIGHTBOX (BIG SCREEN) --- */}
      {selectedImage && (
        <div 
          className="position-fixed top-0 start-0 w-100 h-100 lightbox-overlay d-flex align-items-center justify-content-center"
          style={{ zIndex: 2050 }}
          onClick={() => setSelectedImage(null)}
        >
          <button 
            className="btn btn-link text-white position-absolute top-0 end-0 m-4 p-2"
            onClick={() => setSelectedImage(null)}
          >
            <X size={40} />
          </button>
          <img 
            src={selectedImage} 
            alt="Full Screen" 
            className="img-fluid"
            style={{ maxHeight: '90vh', maxWidth: '90vw', objectFit: 'contain' }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* --- LOGIN MODAL --- */}
      {showLogin && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content border-0 shadow">
              <div className="modal-header border-0 pb-0 justify-content-end">
                <button type="button" className="btn-close" onClick={() => setShowLogin(false)}></button>
              </div>
              <div className="modal-body pt-0">
                <div className="text-center mb-3">
                   <h5 className="modal-title fw-bold">Admin Access</h5>
                   <p className="text-muted small">Enter password to manage shop</p>
                </div>
                <form onSubmit={handleLogin}>
                  <div className="mb-3">
                    <input 
                      type="password" 
                      className="form-control text-center" 
                      placeholder="Password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      autoFocus
                    />
                  </div>
                  <button type="submit" className="btn btn-warning w-100 fw-bold text-white">Unlock</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ADD ITEM MODAL --- */}
      {showAddModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">New Trophy</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)}></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleAddTrophy}>
                  <div className="mb-3 text-center p-3 border border-dashed rounded bg-light">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="img-fluid rounded" style={{ maxHeight: '150px' }} />
                    ) : (
                      <div className="text-muted small py-3">No image selected</div>
                    )}
                    <div className="mt-2">
                       <label className="btn btn-sm btn-outline-primary">
                         Choose Image
                         <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
                       </label>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold text-uppercase">Trophy Name</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={newItem.name} 
                      onChange={e => setNewItem({...newItem, name: e.target.value})}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold text-uppercase">Description</label>
                    <textarea 
                      className="form-control" 
                      rows="3"
                      value={newItem.description} 
                      onChange={e => setNewItem({...newItem, description: e.target.value})}
                    ></textarea>
                  </div>

                  <div className="d-grid">
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                      {isSubmitting ? 'Saving...' : 'Save Trophy'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}