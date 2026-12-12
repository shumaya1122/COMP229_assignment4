import { HashRouter, Routes, Route } from "react-router-dom";
import "./style.css";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Projects from "./pages/Projects";
import Education from "./pages/Education";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import SignUp from "./components/forms/SignUp";
import SignIn from "./components/forms/SignIn";
import QualificationForm from "./components/forms/QualificationForm";
import ProjectForm from "./components/forms/ProjectForm";

function App() {
  return (
    <HashRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/education" element={<Education />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/qualification" element={<QualificationForm />} />
        <Route path="/project" element={<ProjectForm />} />
      </Routes>
      <Footer />
    </HashRouter>
  );
}

export default App;