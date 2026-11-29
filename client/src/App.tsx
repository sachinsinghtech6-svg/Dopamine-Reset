import type {ReactNode} from 'react';
import {Navigate,Route,Routes} from 'react-router-dom';
import {useAuth} from './lib/auth';
import {Spinner} from './components/ui/Shared';
import {AppLayout} from './components/layout/Navigation';
import {Landing} from './pages/Landing';
import {AuthPage,PasswordPage} from './pages/AuthPages';
import {OnboardingPage} from './pages/Onboarding';
import {DashboardPage} from './pages/Dashboard';
import {TrackerPage} from './pages/Tracker';
import {GoalsPage} from './pages/Goals';
import {JournalPage} from './pages/Journal';
import {RoadmapPage} from './pages/Roadmap';
import {UrgePage} from './pages/Urge';
import {FocusPage} from './pages/Focus';
import {ChallengesPage} from './pages/Challenges';
import {InsightsPage} from './pages/Insights';
import {SettingsPage} from './pages/Settings';
import {LegalPage} from './pages/Legal';
function Private({children}:{children:ReactNode}){const{user,loading}=useAuth();if(loading)return <Spinner/>;return user?<>{children}</>:<Navigate to="/login" replace/>}
function PublicOnly({children}:{children:ReactNode}){const{user,loading}=useAuth();if(loading)return <Spinner/>;return user?<Navigate to="/dashboard" replace/>:<>{children}</>}
export default function App(){return <Routes><Route path="/" element={<Landing/>}/><Route path="/login" element={<PublicOnly><AuthPage mode="login"/></PublicOnly>}/><Route path="/signup" element={<PublicOnly><AuthPage mode="signup"/></PublicOnly>}/><Route path="/forgot-password" element={<PasswordPage mode="forgot"/>}/><Route path="/reset-password" element={<PasswordPage mode="reset"/>}/><Route path="/verify-email" element={<PasswordPage mode="verify"/>}/><Route path="/privacy" element={<LegalPage kind="privacy"/>}/><Route path="/terms" element={<LegalPage kind="terms"/>}/><Route path="/onboarding" element={<Private><OnboardingPage/></Private>}/><Route element={<Private><AppLayout/></Private>}><Route path="/dashboard" element={<DashboardPage/>}/><Route path="/tracker" element={<TrackerPage/>}/><Route path="/check-in" element={<Navigate to="/tracker" replace/>}/><Route path="/goals" element={<GoalsPage/>}/><Route path="/journal" element={<JournalPage/>}/><Route path="/journal/:entryId" element={<JournalPage/>}/><Route path="/journey" element={<RoadmapPage/>}/><Route path="/journey/:stageId" element={<RoadmapPage/>}/><Route path="/urge-toolkit" element={<UrgePage/>}/><Route path="/focus" element={<FocusPage/>}/><Route path="/challenges" element={<ChallengesPage/>}/><Route path="/insights" element={<InsightsPage/>}/><Route path="/settings" element={<SettingsPage/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes>}
