import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut, User, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './SidebarProfile.css';

export function SidebarProfile() {
    const { user, isGuest, signOut } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    const handleSignOut = async () => {
        try {
            await signOut();
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    const displayName = user?.email?.split('@')[0] || 'Guest User';
    const initial = displayName[0].toUpperCase();

    return (
        <div className="sidebar-profile-container">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="profile-menu"
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                    >
                        <button className="profile-menu-item danger" onClick={handleSignOut}>
                            <LogOut size={16} />
                            <span>{isGuest ? 'Exit Guest Mode' : 'Sign Out'}</span>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                className={`sidebar-profile ${isOpen ? 'active' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="profile-avatar">
                    {user?.user_metadata?.avatar_url ? (
                        <img src={user.user_metadata.avatar_url} alt="Avatar" />
                    ) : (
                        <span>{initial}</span>
                    )}
                </div>
                <div className="profile-info">
                    <span className="profile-name">{displayName}</span>
                    <span className="profile-email">{isGuest ? 'Offline Mode' : 'Online'}</span>
                </div>
                <ChevronUp size={16} className={`profile-chevron ${isOpen ? 'rotated' : ''}`} />
            </button>
        </div>
    );
}

export default SidebarProfile;
