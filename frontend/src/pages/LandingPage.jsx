import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaIndustry, FaBrain, FaLeaf, FaShieldAlt, FaArrowRight, FaChartLine } from 'react-icons/fa';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-industry-bg text-industry-text flex flex-col justify-between selection:bg-industry-primary">
      {/* 1. Header Navigation */}
      <header className="h-20 w-full px-6 md:px-12 flex items-center justify-between border-b border-white/5 bg-slate-950/20 backdrop-blur-md fixed top-0 left-0 z-30">
        <div className="flex items-center space-x-3">
          <FaIndustry className="text-3xl text-industry-primary" />
          <span className="text-xl font-bold tracking-wider font-mono">SteelWise<span className="text-industry-primary">.AI</span></span>
        </div>
        <nav className="hidden md:flex space-x-8 text-sm font-medium text-industry-muted">
          <a href="#features" className="hover:text-white transition">Features</a>
          <a href="#workflow" className="hover:text-white transition">Workflow</a>
          <a href="#about" className="hover:text-white transition">About</a>
        </nav>
        <Link 
          to="/login" 
          className="px-5 py-2 rounded-lg bg-industry-primary text-white text-sm font-semibold hover:bg-industry-secondary hover:shadow-glow-blue transition duration-200"
        >
          Login
        </Link>
      </header>

      {/* 2. Hero Section */}
      <main className="pt-32 flex-1 max-w-7xl mx-auto px-6 md:px-12">
        <section className="py-12 md:py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-3 py-1 rounded bg-industry-primary/10 text-industry-secondary border border-industry-primary/20 text-xs font-bold font-mono uppercase mb-4 tracking-widest">
              Industry 4.0 Standard
            </span>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white leading-none">
              AI-Driven Steel <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-industry-primary to-industry-success">
                Waste Management
              </span>
            </h1>
            <p className="mt-6 text-industry-muted text-base md:text-lg leading-relaxed">
              Predict production waste volume, classify steel scrap, slag, and hazardous outputs with Linear Discriminant Analysis (LDA), and optimize recycling yield before melting cycles begin.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <Link
                to="/login"
                className="flex items-center justify-center space-x-2 px-8 py-3 rounded-lg bg-gradient-to-r from-industry-primary to-blue-600 text-white font-semibold hover:shadow-glow-blue transition-all duration-200"
              >
                <span>Launch Core Terminal</span>
                <FaArrowRight className="text-sm" />
              </Link>
              <a
                href="#features"
                className="flex items-center justify-center px-8 py-3 rounded-lg border border-white/10 hover:bg-white/5 transition font-semibold"
              >
                Learn More
              </a>
            </div>
          </motion.div>
          
          {/* Animated Graphic */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative flex justify-center"
          >
            {/* Visual Glassmorphic Console Mockup */}
            <div className="w-full max-w-md h-80 rounded-2xl glass-card p-6 shadow-glow-blue relative overflow-hidden flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <span className="text-[10px] font-mono text-industry-muted">INFERENCE ENGINE v1.2</span>
              </div>
              <div className="my-6 space-y-4">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-industry-muted">LDA Segregation Confidence</span>
                  <span className="text-industry-success font-bold">96.8%</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div className="bg-industry-success h-full" style={{ width: '96.8%' }} />
                </div>
                <div className="grid grid-cols-2 gap-4 text-center mt-4">
                  <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                    <span className="text-[10px] text-industry-muted font-mono block">STEEL SCRAP</span>
                    <span className="text-lg font-bold text-white font-mono">32.4T</span>
                  </div>
                  <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                    <span className="text-[10px] text-industry-muted font-mono block">SLAG RECOVERY</span>
                    <span className="text-lg font-bold text-industry-warning font-mono">18.1T</span>
                  </div>
                </div>
              </div>
              <div className="bg-industry-primary/10 border border-industry-primary/20 p-2.5 rounded-lg text-center text-xs text-industry-secondary font-semibold font-mono">
                Optimization Status: Highly Efficient
              </div>
            </div>
          </motion.div>
        </section>

        {/* 3. Features Section */}
        <section id="features" className="py-20 border-t border-white/5">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-white">Why Sustainable Steel Management?</h2>
            <p className="mt-4 text-industry-muted">Transition from reactive waste disposal to active predictive allocation using data-driven pipelines.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-card p-8 rounded-xl border border-white/5">
              <FaBrain className="text-4xl text-industry-primary mb-6" />
              <h3 className="text-xl font-semibold mb-2">Predictive Waste Analytics</h3>
              <p className="text-sm text-industry-muted leading-relaxed">Forecast slag, combustion dust, and lubrication wastes before launching mill equipment to prepare reclamation pipelines.</p>
            </div>
            <div className="glass-card p-8 rounded-xl border border-white/5">
              <FaLeaf className="text-4xl text-industry-success mb-6" />
              <h3 className="text-xl font-semibold mb-2">Carbon Credit Accounting</h3>
              <p className="text-sm text-industry-muted leading-relaxed">Calculate exact carbon reductions (in kg CO2 offsets) obtained by melting recycled steel scrap instead of charging iron ore.</p>
            </div>
            <div className="glass-card p-8 rounded-xl border border-white/5">
              <FaShieldAlt className="text-4xl text-industry-warning mb-6" />
              <h3 className="text-xl font-semibold mb-2">Compliance Safeguards</h3>
              <p className="text-sm text-industry-muted leading-relaxed">Flag hazardous lubricants automatically. Protect factory sites from regulatory fines by tracking disposal safety manifests.</p>
            </div>
          </div>
        </section>

        {/* 4. Workflow Section */}
        <section id="workflow" className="py-20 border-t border-white/5">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-white">The Intelligence Workflow</h2>
            <p className="mt-3 text-industry-muted">How physical production variables translate into high-level economic recommendations.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center font-mono">
            <div className="bg-white/5 p-6 rounded-xl border border-white/5 relative">
              <span className="text-4xl font-bold text-white/10 absolute top-4 left-4">01</span>
              <p className="text-lg font-bold text-white mb-2 mt-6">Production Input</p>
              <p className="text-xs text-industry-muted">Enter quantity, material grade, and active machinery.</p>
            </div>
            <div className="bg-white/5 p-6 rounded-xl border border-white/5 relative">
              <span className="text-4xl font-bold text-white/10 absolute top-4 left-4">02</span>
              <p className="text-lg font-bold text-industry-primary mb-2 mt-6">AI Volume Regressor</p>
              <p className="text-xs text-industry-muted">Calculate physical waste tonnage predictions.</p>
            </div>
            <div className="bg-white/5 p-6 rounded-xl border border-white/5 relative">
              <span className="text-4xl font-bold text-white/10 absolute top-4 left-4">03</span>
              <p className="text-lg font-bold text-industry-warning mb-2 mt-6">LDA Segregation</p>
              <p className="text-xs text-industry-muted">Classify outputs (Recycle, Reuse, Hazardous, Landfill).</p>
            </div>
            <div className="bg-white/5 p-6 rounded-xl border border-white/5 relative">
              <span className="text-4xl font-bold text-white/10 absolute top-4 left-4">04</span>
              <p className="text-lg font-bold text-industry-success mb-2 mt-6">Mitigation Strategy</p>
              <p className="text-xs text-industry-muted">Generate expected recycling revenues and priorities.</p>
            </div>
          </div>
        </section>
      </main>

      {/* 5. Footer */}
      <footer className="w-full py-8 border-t border-white/5 bg-slate-950/20 text-center text-xs text-industry-muted mt-20">
        <p>&copy; {new Date().getFullYear()} SteelWise-AI. Industry 4.0 Final Year Project B.Sc CS + AI. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
