import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Mail, FileDown, BarChart3, Target, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import robotWorkspace from "@/assets/robot-workspace.png";


const Index = () => {
  const navigate = useNavigate();






  const features = [
    {
      
      icon: Search,
      title: "Smart Lead Scraping",
      description: "Extract company data including emails, social links, and contact info from any category",
    },
    {
      icon: Mail,
      title: "Automated Email Sequences",
      description: "Create personalized email campaigns that run on autopilot",
    },
    {
      icon: FileDown,
      title: "Easy Export",
      description: "Download your leads as CSV files ready for your CRM",
    },
    {
      icon: BarChart3,
      title: "Analytics & Insights",
      description: "Track open rates, click-through rates, and campaign performance",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Define Your Target",
      description: "Enter the category and location of companies you want to reach",
    },
    {
      number: "02",
      title: "Scrape & Organize",
      description: "Our AI extracts verified contact data and organizes it for you",
    },
    {
      number: "03",
      title: "Launch Campaigns",
      description: "Create email sequences and start converting leads into customers",
    },
  ];



  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative container mx-auto px-4 py-20 md:py-32 overflow-hidden">
        <div className="absolute top-20 right-10 w-72 h-72 hero-gradient opacity-20 blur-3xl rounded-full animate-pulse-slow"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-accent/20 opacity-20 blur-3xl rounded-full animate-pulse-slow"></div>
        
        <div className="grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-8 animate-slide-up">
            <div className="inline-block animate-fade-in">
              <div className="bg-gradient-to-r from-primary/20 to-accent/20 text-primary px-5 py-2 rounded-full text-sm font-semibold border border-primary/20 shadow-lg">
                ✨ AI-Powered Lead Generation
              </div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Find & Convert Leads{" "}
              <span className="hero-gradient bg-clip-text text-white animate-fade-in rounded-2xl text-5xl">Effortlessly</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed">
              Automate lead scraping, personalize outreach, and grow your business with AI-powered email
              marketing that actually converts.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <Button size="lg" variant="hero" onClick={() => navigate("/auth")} className="text-lg px-8 shadow-xl hover:shadow-2xl transition-all hover:scale-105">
                Get Started Free
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 hover:scale-105 transition-all">
                Watch Demo
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-border/50">
              <div className="text-center lg:text-left">
                <div className="text-3xl md:text-4xl font-bold hero-gradient bg-clip-text text-white rounded-2xl p-3">10K+</div>
                <div className="text-sm text-muted-foreground mt-1">Active Users</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-3xl md:text-4xl font-bold hero-gradient bg-clip-text text-white rounded-2xl p-3">1M+</div>
                <div className="text-sm text-muted-foreground mt-1">Leads Generated</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-3xl md:text-4xl font-bold hero-gradient bg-clip-text text-white rounded-2xl p-3">45%</div>
                <div className="text-sm text-muted-foreground mt-1">Avg. Open Rate</div>
              </div>
            </div>
          </div>

          <div className="relative animate-fade-in">
            <div className="absolute -inset-4 hero-gradient opacity-30 blur-3xl rounded-full animate-pulse-slow"></div>
            <div className="relative animate-float">
              <img
                src={robotWorkspace}
                alt="AI robot working on lead generation"
                className="w-full rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative container mx-auto px-4 py-24 bg-muted/30">
        <div className="text-center mb-16 animate-slide-up">
          <div className="inline-block mb-4">
            <div className="bg-primary/10 text-primary px-4 py-1 rounded-full text-sm font-semibold">
              FEATURES
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Everything You Need to Scale</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Powerful features designed to help you find, engage, and convert more leads
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 hover:border-primary/50 bg-card/50 backdrop-blur"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader>
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="h-7 w-7 text-primary group-hover:text-accent transition-colors" />
                </div>
                <CardTitle className="text-xl group-hover:text-primary transition-colors">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="container mx-auto px-4 py-24">
        <div className="text-center mb-16 animate-slide-up">
          <div className="inline-block mb-4">
            <div className="bg-accent/10 text-accent px-4 py-1 rounded-full text-sm font-semibold">
              SIMPLE PROCESS
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">How It Works</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            From prospect to customer in three simple steps
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-12 relative">
          {steps.map((step, index) => (
            <div key={index} className="relative group">
              <div className="flex flex-col items-center text-center space-y-6 p-6 rounded-2xl hover:bg-muted/50 transition-all duration-300">
                <div className="relative">
                  <div className="absolute inset-0 hero-gradient opacity-20 blur-xl rounded-full group-hover:opacity-40 transition-opacity"></div>
                  <div className="relative w-20 h-20 rounded-full hero-gradient text-white flex items-center justify-center text-3xl font-bold shadow-xl group-hover:scale-110 transition-transform">
                    {step.number}
                  </div>
                </div>
                <h3 className="text-2xl font-bold group-hover:text-primary transition-colors">{step.title}</h3>
                <p className="text-muted-foreground text-lg leading-relaxed">{step.description}</p>
              </div>
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-10 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary to-accent opacity-30"></div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="container mx-auto px-4 py-24 flex flex-col items-center justify-center bg-blue-50">
        <div className="text-center mb-16 animate-slide-up">
          <div className="inline-block mb-4">
            <div className="bg-primary/10 text-primary px-4 py-1 rounded-full text-sm font-semibold">
              PRICING
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Simple, Transparent Pricing</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Choose the plan that fits your business needs
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-10 max-w-7xl mx-auto">
          {/* Free Plan */}
          <Card className="relative hover:shadow-2xl transition-all duration-300 border-2 hover:border-primary/50  ">
            <CardHeader>
              <CardTitle className="text-2xl">Free</CardTitle>
              <CardDescription>Get started for free</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">$0</span>
                <span className="text-muted-foreground">/month</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                  </div>
                  <span>50 leads per month</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                  </div>
                  <span>100 emails per month</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                  </div>
                  <span>Basic templates</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                  </div>
                  <span>Community support</span>
                </li>
              </ul>
              <Button className="w-full mt-6" onClick={() => navigate("/auth")}>
                Start Free
              </Button>
            </CardContent>
          </Card>

          

          {/* Professional Plan */}
          <Card className="relative hover:shadow-2xl transition-all duration-300 border-2 border-primary shadow-lg scale-105">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
              Most Popular
            </div>
            <CardHeader>
              <CardTitle className="text-2xl">Professional</CardTitle>
              <CardDescription>For growing businesses</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">$50</span>
                <span className="text-muted-foreground">/month</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                  </div>
                  <span>5,000 leads per month</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                  </div>
                  <span>10,000 emails per month</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                  </div>
                  <span>Advanced AI templates</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                  </div>
                  <span>Priority support</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                  </div>
                  <span>Analytics dashboard</span>
                </li>
              </ul>
              <Button className="w-full mt-6" onClick={() => navigate("/auth")}>
                Coming Soon 
              </Button>

            </CardContent>
          </Card>

         
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-24">
        <Card className="relative hero-gradient text-white border-0 overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/5 rounded-full blur-3xl"></div>
          <CardContent className="relative py-20 px-8 text-center">
            <div className="inline-block mb-6 animate-fade-in">
              <Zap className="h-12 w-12 mx-auto mb-4 animate-pulse" />
            </div>
            <h2 className="text-4xl md:text-6xl font-bold mb-6 animate-slide-up">Ready to 10x Your Lead Generation?</h2>
            <p className="text-xl md:text-2xl mb-10 opacity-95 max-w-3xl mx-auto leading-relaxed">
              Join thousands of businesses using LeadGen AI to automate their outreach and close more deals
            </p>
            <Button 
              size="lg" 
              variant="outline" 
              onClick={() => navigate("/auth")}
              className="bg-white text-primary hover:bg-blue-400 hover:scale-110 transition-all text-lg px-10 py-6 shadow-xl"
            >
              Start Free Trial →
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                  <Search className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="font-bold text-xl">LeadGen AI</span>
              </div>
              <p className="text-sm text-muted-foreground">
                AI-powered lead generation and email marketing platform
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-primary transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-primary transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Integrations</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">About</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Contact</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Security</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border mt-12 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2026 LeadGen AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
