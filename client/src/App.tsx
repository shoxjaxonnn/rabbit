import { BrowserRouter, Route, Routes } from 'react-router-dom'
import StaffLayout from './components/StaffLayout'
import StudentLayout from './components/StudentLayout'
import Dashboard from './pages/Dashboard'
import Diagnostics from './pages/Diagnostics'
import Heatmap from './pages/Heatmap'
import Interview from './pages/Interview'
import Login from './pages/Login'
import Result from './pages/Result'
import StudentHome from './pages/StudentHome'
import StudentMap from './pages/StudentMap'
import StudentPlan from './pages/StudentPlan'
import StudentProfile from './pages/StudentProfile'
import StudentResult from './pages/StudentResult'
import Students from './pages/Students'
import Subjects from './pages/Subjects'
import Teachers from './pages/Teachers'
import TeacherPanel from './pages/TeacherPanel'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/staff" element={<StaffLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="students/:id" element={<StudentProfile />} />
          <Route path="heatmap" element={<Heatmap />} />
          <Route path="teachers" element={<Teachers />} />
          <Route path="subjects" element={<Subjects />} />
          <Route path="diagnostics" element={<Diagnostics />} />
          <Route path="results/:id" element={<Result />} />
        </Route>
        <Route path="/teacher" element={<StaffLayout />}>
          <Route index element={<TeacherPanel />} />
        </Route>
        <Route path="/me" element={<StudentLayout />}>
          <Route index element={<StudentHome />} />
          <Route path="interview" element={<Interview />} />
          <Route path="result" element={<StudentResult />} />
          <Route path="map" element={<StudentMap />} />
          <Route path="plan" element={<StudentPlan />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
