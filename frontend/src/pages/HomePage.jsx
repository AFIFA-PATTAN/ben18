import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../components/Modal'
import './HomePage.css'
import api from '../utils/api'

const HomePage = () => {
  const [showModal, setShowModal] = useState(false)
  const [stats, setStats] = useState({
    activeUsers: 0,
    totalSessions: 0,
    topicsCovered: 0,
    satisfactionRate: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPlatformStats()
  }, [])

  const fetchPlatformStats = async () => {
    try {
      setLoading(true)
      // Make API call without authentication for public stats
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/stats`)
      const data = await response.json()
      
      if (data.success) {
        setStats(data.data)
      }
    } catch (error) {
      console.error('Error fetching platform stats:', error)
      // Keep default values on error
    } finally {
      setLoading(false)
    }
  }

  const handleContactSubmit = async (e) => {
    e.preventDefault()
    
    const formData = {
      name: e.target.name.value,
      email: e.target.email.value,
      subject: e.target.subject.value,
      message: e.target.message.value
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
      
      const data = await response.json()
      
      if (data.success) {
        alert(data.message)
        e.target.reset()
      } else {
        alert(data.message || 'Failed to send message. Please try again.')
      }
    } catch (error) {
      console.error('Error submitting contact form:', error)
      alert('Failed to send message. Please try again later.')
    }
  }

  return (
    <div className="home-page">
      <nav className="topnav" role="navigation" aria-label="Main Navigation">
        <div className="brand">
          <div className="omnitrix" aria-hidden="true">
            <div className="core" aria-hidden="true"></div>
          </div>
          <span className="logo-text">GreyMatter Connect</span>
        </div>

        <div className="nav-center" role="menu">
          <a href="#home" role="menuitem">Home</a>
          <a href="#about" role="menuitem">About</a>
          <a href="#features" role="menuitem">Features</a>
          <a href="#contact" role="menuitem">Contact</a>
        </div>

        <div className="nav-right">
          <button className="btn primary" onClick={() => setShowModal(true)}>
            Get Started
          </button>
        </div>
      </nav>

      <main className="container" id="home">
        <section className="hero" aria-labelledby="main-title">
          <div className="hero-left">
            <div className="tag">Connect • Learn • Grow</div>
            <h1 id="main-title" className="title">
              GreyMatter Connect — The Peer Learning Network
            </h1>
            <p className="subtitle">
              Learn smarter. Connect faster. Grow together. A symmetrical peer network 
              designed to spark collaboration, study sessions, and meaningful progress — 
              all in a neon-futuristic aesthetic.
            </p>

            <div className="hero-ctas">
              <button className="btn primary glow" onClick={() => setShowModal(true)}>
                Get Started
              </button>
              <button className="btn" onClick={() => setShowModal(true)}>
                Explore Peers
              </button>
            </div>
          </div>

          <div className="hero-vis" aria-hidden="true">
            <div className="vis-layer layer-back"></div>
            <div className="vis-layer layer-mid"></div>
            <div className="vis-layer layer-front">
              <div className="omnitrix large pulse">
                <div className="core"></div>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="about-section" aria-label="About">
          <div className="section-header">
            <span className="section-tag">Who We Are</span>
            <h2 className="section-title">About GreyMatter Connect</h2>
            <p className="section-subtitle">
              A revolutionary platform designed to transform how students learn together
            </p>
          </div>

          <div className="about-content">
            <div className="about-text">
              <h3>📚 Our Mission</h3>
              <p>
                GreyMatter Connect is built on the belief that learning is most effective when it's collaborative. 
                We've created a space where students can connect with like-minded peers, share knowledge, 
                and grow together in a supportive environment.
              </p>

              <h3>🎯 Our Vision</h3>
              <p>
                We envision a world where geographical boundaries don't limit educational opportunities. 
                Through our platform, we're building a global community of learners who help each other 
                achieve their academic and professional goals.
              </p>

              <h3>⚡ Why Choose Us</h3>
              <ul className="benefits-list">
                <li>🌟 Peer-to-peer learning that's personalized and effective</li>
                <li>🔒 Safe and secure environment with verified users</li>
                <li>📊 Track your progress and see your growth over time</li>
                <li>🌍 Connect with learners from around the world</li>
                <li>💡 Access to diverse perspectives and learning styles</li>
              </ul>
            </div>

            <div className="about-stats">
              <div className="stat-card">
                <div className="stat-number">
                  {loading ? '...' : `${stats.activeUsers}+`}
                </div>
                <div className="stat-label">Active Learners</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">
                  {loading ? '...' : `${stats.totalSessions}+`}
                </div>
                <div className="stat-label">Study Sessions</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">
                  {loading ? '...' : `${stats.topicsCovered}+`}
                </div>
                <div className="stat-label">Topics Covered</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">
                  {loading ? '...' : `${stats.satisfactionRate}%`}
                </div>
                <div className="stat-label">Satisfaction Rate</div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="features-section" aria-label="Features">
          <div className="section-header">
            <span className="section-tag">What We Offer</span>
            <h2 className="section-title">Powerful Features for Effective Learning</h2>
            <p className="section-subtitle">
              Everything you need to collaborate, learn, and succeed
            </p>
          </div>

          <div className="features">
            <article className="card">
              <div className="ico">👥</div>
              <h3>Smart Peer Matching</h3>
              <p>Our intelligent algorithm connects you with study partners who match your learning goals, 
              subjects, and availability. Build study groups that actually stick.</p>
            </article>

            <article className="card">
              <div className="ico">💬</div>
              <h3>Real-Time Chat</h3>
              <p>Seamless communication with organized threads, quick reactions, file sharing, 
              and pinned resources for every session. Stay connected with your study group.</p>
            </article>

            <article className="card">
              <div className="ico">🧠</div>
              <h3>Interactive Study Sessions</h3>
              <p>Schedule, host, and join focused study sessions with integrated video calls, 
              shared whiteboards, timers, and collaborative notes.</p>
            </article>

            <article className="card">
              <div className="ico">📅</div>
              <h3>Smart Scheduling</h3>
              <p>Coordinate study sessions effortlessly with our intelligent scheduling system. 
              Set your availability and find times that work for everyone.</p>
            </article>

            <article className="card">
              <div className="ico">🎥</div>
              <h3>Video Integration</h3>
              <p>Built-in Jitsi video conferencing for seamless face-to-face learning. 
              No external apps needed - everything in one place.</p>
            </article>

            <article className="card">
              <div className="ico">⭐</div>
              <h3>Feedback System</h3>
              <p>Rate and review your study sessions. Help build a community of trusted learners 
              and find the best study partners for you.</p>
            </article>

            <article className="card">
              <div className="ico">🔔</div>
              <h3>Smart Notifications</h3>
              <p>Never miss a session with intelligent reminders. Get notified about upcoming sessions, 
              new messages, and connection requests.</p>
            </article>

            <article className="card">
              <div className="ico">👤</div>
              <h3>Rich Profiles</h3>
              <p>Showcase your skills, interests, and learning goals. Let others know what you're 
              studying and what you can teach.</p>
            </article>

            <article className="card">
              <div className="ico">🔐</div>
              <h3>Secure & Private</h3>
              <p>Your data is protected with industry-standard security. Control who can see your 
              information and connect with you.</p>
            </article>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="contact-section" aria-label="Contact">
          <div className="section-header">
            <span className="section-tag">Get In Touch</span>
            <h2 className="section-title">Contact Us</h2>
            <p className="section-subtitle">
              Have questions? We'd love to hear from you
            </p>
          </div>

          <div className="contact-content">
            <div className="contact-info">
              <div className="contact-card">
                <div className="contact-icon">📧</div>
                <h3>Email Us</h3>
                <p>Use the contact form</p>
                <p className="contact-subtext">We'll respond within 24 hours</p>
              </div>

              <div className="contact-card">
                <div className="contact-icon">💬</div>
                <h3>Live Chat</h3>
                <p>Available 24/7</p>
                <button className="btn primary" onClick={() => setShowModal(true)}>
                  Start Chat
                </button>
              </div>

              <div className="contact-card">
                <div className="contact-icon">🌐</div>
                <h3>Social Media</h3>
                <div className="social-links">
                  <a href="#" className="social-link">Twitter</a>
                  <a href="#" className="social-link">LinkedIn</a>
                  <a href="#" className="social-link">Discord</a>
                </div>
              </div>
            </div>

            <div className="contact-form-container">
              <form className="contact-form" onSubmit={handleContactSubmit}>
                <h3>Send us a message</h3>
                
                <div className="form-group">
                  <label htmlFor="name">Your Name</label>
                  <input 
                    type="text" 
                    id="name" 
                    name="name" 
                    placeholder="John Doe" 
                    required 
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Your Email</label>
                  <input 
                    type="email" 
                    id="email" 
                    name="email" 
                    placeholder="john@example.com" 
                    required 
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="subject">Subject</label>
                  <input 
                    type="text" 
                    id="subject" 
                    name="subject" 
                    placeholder="How can we help?" 
                    required 
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="message">Message</label>
                  <textarea 
                    id="message" 
                    name="message" 
                    rows="5" 
                    placeholder="Tell us more..." 
                    required
                  ></textarea>
                </div>

                <button type="submit" className="btn primary glow">
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
        <h3>Join GreyMatter Connect</h3>
        <p>Sign up or log in to unlock peer matching, chat, and session hosting.</p>
        <div className="modal-cta">
          <Link to="/signup" className="btn primary">Sign Up</Link>
          <Link to="/login" className="btn">Log In</Link>
        </div>
      </Modal>

      <footer>
        <div className="footer-sep" role="separator" aria-hidden="true"></div>
        <div className="footer-content">
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <a href="#feedback">Feedback</a>
        </div>
        <div className="footer-copy">© 2025 GreyMatter Connect</div>
      </footer>
    </div>
  )
}

export default HomePage
