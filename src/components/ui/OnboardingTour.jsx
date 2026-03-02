import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckSquare, Target, Timer, Trophy, Calendar,
    ChevronRight, ChevronLeft, X, Sparkles
} from 'lucide-react';
import { db } from '../../stores/db';
import './OnboardingTour.css';

const TOUR_STEPS = [
    {
        id: 'welcome',
        title: 'Welcome to Taskflow! 🎉',
        description: 'Your all-in-one productivity app. Let me show you around!',
        icon: Sparkles,
        color: '#8b5cf6'
    },
    {
        id: 'tasks',
        title: 'Manage Your Tasks',
        description: 'Create tasks with subtasks, tags, and effort levels. Pin important ones and snooze others for later.',
        icon: CheckSquare,
        color: '#3b82f6'
    },
    {
        id: 'habits',
        title: 'Build Better Habits',
        description: 'Track daily habits with streaks. View your monthly calendar and see your progress over time.',
        icon: Target,
        color: '#22c55e'
    },
    {
        id: 'pomodoro',
        title: 'Stay Focused',
        description: 'Use the Pomodoro timer to work in focused sessions. Customize work and break durations in settings.',
        icon: Timer,
        color: '#06b6d4'
    },
    {
        id: 'achievements',
        title: 'Earn Achievements',
        description: 'Complete tasks and build streaks to unlock 16 achievements. Watch for the confetti celebration! 🎊',
        icon: Trophy,
        color: '#f59e0b'
    },
    {
        id: 'calendar',
        title: 'Plan Your Week',
        description: 'View all your tasks in the calendar. Switch between day, week, and month views.',
        icon: Calendar,
        color: '#ec4899'
    }
];

export function OnboardingTour({ onComplete }) {
    const [currentStep, setCurrentStep] = useState(0);
    const [isOpen, setIsOpen] = useState(false);

    // Check if tour has been completed before
    useEffect(() => {
        const checkTourStatus = async () => {
            const completed = await db.settings.get('onboardingComplete');
            if (!completed) {
                setIsOpen(true);
            }
        };
        checkTourStatus();
    }, []);

    const handleNext = () => {
        if (currentStep < TOUR_STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            handleComplete();
        }
    };

    const handlePrev = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    const handleComplete = async () => {
        await db.settings.put({ key: 'onboardingComplete', value: true });
        setIsOpen(false);
        onComplete?.();
    };

    const handleSkip = async () => {
        await db.settings.put({ key: 'onboardingComplete', value: true });
        setIsOpen(false);
    };

    const step = TOUR_STEPS[currentStep];
    const Icon = step.icon;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="onboarding-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <motion.div
                        className="onboarding-modal"
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    >
                        <button className="onboarding-skip" onClick={handleSkip}>
                            Skip
                        </button>

                        {/* Icon */}
                        <motion.div
                            className="onboarding-icon"
                            style={{ background: step.color }}
                            key={step.id}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 300 }}
                        >
                            <Icon size={32} />
                        </motion.div>

                        {/* Content */}
                        <motion.div
                            className="onboarding-content"
                            key={`content-${step.id}`}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            <h2 className="onboarding-title">{step.title}</h2>
                            <p className="onboarding-description">{step.description}</p>
                        </motion.div>

                        {/* Progress */}
                        <div className="onboarding-progress">
                            {TOUR_STEPS.map((_, idx) => (
                                <div
                                    key={idx}
                                    className={`progress-dot ${idx === currentStep ? 'active' : ''} ${idx < currentStep ? 'completed' : ''}`}
                                />
                            ))}
                        </div>

                        {/* Navigation */}
                        <div className="onboarding-nav">
                            <button
                                className="btn btn-ghost"
                                onClick={handlePrev}
                                disabled={currentStep === 0}
                            >
                                <ChevronLeft size={18} />
                                Back
                            </button>
                            <button className="btn btn-primary" onClick={handleNext}>
                                {currentStep === TOUR_STEPS.length - 1 ? "Let's Go!" : 'Next'}
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default OnboardingTour;
