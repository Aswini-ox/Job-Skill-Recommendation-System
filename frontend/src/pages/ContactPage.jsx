import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';

export default function ContactPage() { const { addToast } = useToast();
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => { setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => { e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsSent(true);
      addToast({
        type: 'success', title: 'Message Sent Successfully', message: 'Thank you for reaching out! Our team will respond within 24 hours.' });
    }, 600);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-12 animate-fade-up">
      { /* Header */ }
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 dark:bg-brand-950/70 dark:border-brand-800/80 text-xs font-bold text-brand-700 dark:text-brand-300">
          <MessageSquare className="w-4 h-4 text-brand-500" />
          <span>Get in Touch</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-dark-900 dark:text-white tracking-tight">
          Contact CareerMatch AI
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Have questions regarding recommendations, employer integrations, or candidate accounts? We are here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        { /* Contact Information & Hours */ }
        <div className="lg:col-span-5 space-y-6">
          <div className="card p-6 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-6">
            <h3 className="text-base font-bold text-dark-900 dark:text-white">Platform Headquarters</h3>
            
            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-dark-900 dark:text-white block">Email Support</span>
                  <a href="mailto:support@careermatch.ai" className="text-slate-500 hover:text-brand-600">
                    support@careermatch.ai
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-dark-900 dark:text-white block">Candidate Support Hotline</span>
                  <span className="text-slate-500">+1 (800) 555-MATCH (Mon-Fri, 9am-6pm EST)</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-dark-900 dark:text-white block">Engineering Hub</span>
                  <span className="text-slate-500">San Francisco, CA & Global Remote</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        { /* Contact Form */ }
        <div className="lg:col-span-7">
          <div className="card p-6 sm:p-8 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800">
            { isSent ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-dark-900 dark:text-white">Message Received!</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Thank you for reaching out. A platform engineer or candidate advisor will reply to your email shortly.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsSent(false);
                    setFormData({ name: '', email: '', subject: '', message: '' });
                  }}
                >
                  Send Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={ handleSubmit } className="space-y-4">
                <h3 className="text-base font-bold text-dark-900 dark:text-white">Send Us a Direct Message</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Your Name"
                    name="name"
                    placeholder="Jane Doe"
                    value={ formData.name }
                    onChange={ handleChange }
                    required
                  />
                  <Input
                    label="Your Email"
                    type="email"
                    name="email"
                    placeholder="jane@company.com"
                    value={ formData.email }
                    onChange={ handleChange }
                    required
                  />
                </div>

                <Input
                  label="Subject"
                  name="subject"
                  placeholder="e.g. Question about ML recommendations"
                  value={ formData.subject }
                  onChange={ handleChange }
                  required
                />

                <div className="space-y-1.5">
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Message
                  </label>
                  <textarea
                    name="message"
                    rows={ 4 }
                    value={ formData.message }
                    onChange={ handleChange }
                    required
                    placeholder="How can our team help you today?"
                    className="input-base resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full sm:w-auto font-bold"
                  isLoading={ isLoading }
                  rightIcon={ Send }
                >
                  Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
