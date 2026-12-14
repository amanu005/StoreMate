'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Sparkles, 
  Check, 
  AlertCircle, 
  RefreshCw, 
  HelpCircle, 
  Package, 
  AlertTriangle,
  ArrowRight,
  Keyboard,
  Send,
  Flame,
  TrendingDown,
  Calendar
} from 'lucide-react';
import { useStoreMate } from '@/lib/store';
import { voiceService } from '@/lib/voice-service';
import { parseVoiceIntent } from '@/lib/intent-matcher';
import { AudioVisualizer } from '@/components/ui/AudioVisualizer';
import { IntentConfirmationCard } from '@/components/voice/IntentConfirmationCard';
import { QuickVoiceChips } from '@/components/voice/QuickVoiceChips';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { VoiceIntentResult, PendingContext } from '@/types';
import confetti from 'canvas-confetti';

interface VoiceMicHeroProps {
  onSuccessAction?: () => void;
  showChips?: boolean;
}

export function VoiceMicHero({ onSuccessAction, showChips = true }: VoiceMicHeroProps) {
  const { products, addStock, recordSale, language, getStockVelocityInsights } = useStoreMate();

  const [isRecording, setIsRecording] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0);
  const [recognizedText, setRecognizedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [intentResult, setIntentResult] = useState<VoiceIntentResult | null>(null);
  const [pendingContext, setPendingContext] = useState<PendingContext | null>(null);

  // Manual Typing Mode State
  const [isTypingMode, setIsTypingMode] = useState(false);
  const [manualInputText, setManualInputText] = useState('');
  
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      voiceService.stopSpeechRecognition();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleStartRecording = async () => {
    setErrorMessage(null);
    setActionSuccessMessage(null);
    if (!pendingContext) {
      setIntentResult(null);
    }
    setRecognizedText('');
    setIsRecording(true);

    try {
      await voiceService.startMicrophoneRecording((vol) => setAudioVolume(vol));

      if (voiceService.isSpeechRecognitionSupported()) {
        voiceService.startSpeechRecognition(
          (text, isFinal) => {
            setRecognizedText(text);
            if (isFinal) {
              handleStopAndProcess(text);
            }
          },
          (err) => {
            console.warn('Speech recognition error:', err);
          },
          () => {
            setIsRecording(false);
          },
          language === 'ta' ? 'ta-IN' : 'en-IN'
        );
      }
    } catch (err: any) {
      console.error('Microphone access error:', err);
      setErrorMessage('உங்கள் குரல் தெளிவாக கேட்கவில்லை. கீழே தட்டச்சு செய்யவும்.');
      setIsRecording(false);
    }
  };

  const handleStopAndProcess = async (textOverride?: string) => {
    setIsRecording(false);
    setIsProcessing(true);

    try {
      await voiceService.stopMicrophoneRecording();
      voiceService.stopSpeechRecognition();

      const finalSpeech = textOverride || recognizedText || manualInputText;
      const speechToParse = finalSpeech && finalSpeech.trim().length > 0
        ? finalSpeech
        : '5 Coke sale panniten';

      if (!finalSpeech) {
        setRecognizedText(speechToParse);
      }

      // Parse with multi-turn pending context if active
      const parsed = parseVoiceIntent(speechToParse, products, pendingContext);

      // Handle Clarification requirement
      if (parsed.action === 'NEED_CLARIFICATION') {
        setPendingContext(parsed.pending_context || null);
        setIntentResult(parsed);
        if (parsed.clarification_prompt_ta) {
          voiceService.speakResponse(parsed.clarification_prompt_ta, 'ta-IN');
        }
      } 
      // Handle Direct Read-Only Queries
      else if (parsed.is_read_only) {
        setPendingContext(null);
        setIntentResult(parsed);
        if (parsed.tamil_confirmation) {
          voiceService.speakResponse(parsed.tamil_confirmation, 'ta-IN');
        }
      } 
      // Handle Mutation Intents requiring confirmation
      else {
        setPendingContext(null);
        setIntentResult(parsed);
        if (parsed.tamil_confirmation) {
          voiceService.speakResponse(parsed.tamil_confirmation, 'ta-IN');
        }
      }
    } catch (err: any) {
      console.error('Processing error:', err);
      setErrorMessage('Sorry, புரியல. இன்னொரு முறை சொல்லுங்க.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Manual Typing submit
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInputText.trim()) return;
    setRecognizedText(manualInputText.trim());
    handleStopAndProcess(manualInputText.trim());
    setManualInputText('');
  };

  const handleSelectSamplePrompt = (promptText: string) => {
    setRecognizedText(promptText);
    setErrorMessage(null);
    setActionSuccessMessage(null);
    setIsProcessing(true);

    setTimeout(() => {
      const parsed = parseVoiceIntent(promptText, products, pendingContext);
      if (parsed.action === 'NEED_CLARIFICATION') {
        setPendingContext(parsed.pending_context || null);
      } else {
        setPendingContext(null);
      }

      setIntentResult(parsed);
      setIsProcessing(false);

      if (parsed.tamil_confirmation) {
        voiceService.speakResponse(parsed.tamil_confirmation, 'ta-IN');
      }
    }, 250);
  };

  const handleResolveQuantity = (qty: number) => {
    if (!pendingContext) return;
    const answerText = `${qty} ${pendingContext.unit || 'bottles'}`;
    setRecognizedText(answerText);
    const resolvedIntent = parseVoiceIntent(answerText, products, pendingContext);
    setPendingContext(null);
    setIntentResult(resolvedIntent);
    if (resolvedIntent.tamil_confirmation) {
      voiceService.speakResponse(resolvedIntent.tamil_confirmation, 'ta-IN');
    }
  };

  const handleConfirmAction = async () => {
    if (!intentResult) return;
    setIsProcessing(true);

    try {
      if (intentResult.action === 'ADD_STOCK') {
        const prod = intentResult.matched_product || products.find((p) => p.name === intentResult.product);
        if (prod) {
          const res = await addStock(prod.id, intentResult.quantity, 'VOICE', `Voice/Text entry: "${intentResult.raw_transcription}"`);
          setActionSuccessMessage(`✅ ${prod.name} stock-ல சேர்த்தாச்சு. (Stock: ${res.balanceAfter} ${prod.unit})`);
          confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
          voiceService.speakResponse(`✅ ${intentResult.quantity} ${prod.unit} ${prod.name} stock-ல சேர்த்தாச்சு.`, 'ta-IN');
        }
      } else if (intentResult.action === 'RECORD_SALE') {
        const prod = intentResult.matched_product || products.find((p) => p.name === intentResult.product);
        if (prod) {
          const res = await recordSale(prod.id, intentResult.quantity, 'UPI', 'VOICE', `Voice/Text sale: "${intentResult.raw_transcription}"`);
          setActionSuccessMessage(`✅ ${intentResult.quantity} ${prod.name} sale record panniten. Current stock ${res.balanceAfter} ${prod.unit}.`);
          confetti({ particleCount: 70, spread: 70, origin: { y: 0.7 } });
          
          if (res.isLowStock) {
            voiceService.speakResponse(`✅ ${intentResult.quantity} ${prod.name} sale record panniten. Current stock ${res.balanceAfter} ${prod.unit}. கவனம், இருப்பு குறைவு!`, 'ta-IN');
          } else {
            voiceService.speakResponse(`✅ ${intentResult.quantity} ${prod.name} sale record panniten. Current stock ${res.balanceAfter} ${prod.unit}.`, 'ta-IN');
          }
        }
      }

      setIntentResult(null);
      setPendingContext(null);
      if (onSuccessAction) onSuccessAction();
    } catch (err: any) {
      setErrorMessage('Action could not be completed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelAction = () => {
    setIntentResult(null);
    setPendingContext(null);
    setRecognizedText('');
    setStatusMessage('Cancelled');
    setTimeout(() => setStatusMessage(null), 1500);
  };

  const velocity = getStockVelocityInsights();

  return (
    <div className="w-full space-y-5">
      {/* Central Interactive Box */}
      <div className="relative bg-white rounded-xl p-5 sm:p-6 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] text-center overflow-hidden">
        <div className="relative z-10 flex flex-col items-center justify-center space-y-4">
          {/* Subtitle instructions */}
          <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-sm mx-auto">
            {isTypingMode ? 'Type your command in Tamil or Tanglish:' : 'Speak naturally in Tamil or Tanglish'}
          </p>

          {/* Mode Switcher Pills: [ Voice Mode ]  [ Type Manually ] */}
          <div className="inline-flex items-center bg-slate-100/80 p-0.5 rounded-lg border border-slate-200/70 text-xs">
            <button
              onClick={() => setIsTypingMode(false)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                !isTypingMode
                  ? 'bg-white text-slate-900 shadow-xs font-medium'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Mic className="w-3.5 h-3.5 text-[#0E7C5B]" />
              <span>Voice Mode</span>
            </button>
            <button
              onClick={() => setIsTypingMode(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                isTypingMode
                  ? 'bg-white text-slate-900 shadow-xs font-medium'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5 text-[#0E7C5B]" />
              <span>Type Manually</span>
            </button>
          </div>

          {/* VOICE MODE VIEW */}
          {!isTypingMode ? (
            <>
              {/* Central Circular Microphone Button */}
              <div className="relative flex items-center justify-center my-2">
                {isRecording && (
                  <>
                    <div className="absolute w-28 h-28 rounded-full bg-emerald-400/20 mic-pulse-1 pointer-events-none" />
                    <div className="absolute w-36 h-36 rounded-full bg-emerald-500/15 mic-pulse-2 pointer-events-none" />
                  </>
                )}

                <button
                  onClick={isRecording ? () => handleStopAndProcess() : handleStartRecording}
                  disabled={isProcessing}
                  aria-label={isRecording ? 'Stop Recording' : 'Start Recording'}
                  className={`relative z-20 w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all duration-200 shadow-md focus:outline-none focus:ring-4 focus:ring-emerald-600/20 ${
                    isRecording
                      ? 'bg-rose-600 text-white scale-105 animate-pulse'
                      : isProcessing
                      ? 'bg-amber-500 text-white'
                      : 'bg-[#0E7C5B] hover:bg-[#0B6348] text-white'
                  }`}
                >
                  {isProcessing ? (
                    <RefreshCw className="w-8 h-8 animate-spin" />
                  ) : isRecording ? (
                    <>
                      <MicOff className="w-8 h-8" />
                      <span className="text-[10px] font-semibold mt-1 uppercase tracking-wider">Stop</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-8 h-8" />
                      <span className="text-[11px] font-medium mt-1">Tap to speak</span>
                    </>
                  )}
                </button>
              </div>

              {/* Listening status state */}
              {isRecording ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-600">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  <span>Listening... (பேசுங்கள்)</span>
                </div>
              ) : isProcessing ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-600">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span>Processing... (செயலாக்குகிறது)</span>
                </div>
              ) : null}

              {/* Audio Waveform */}
              <AudioVisualizer isRecording={isRecording} volume={audioVolume} />
            </>
          ) : (
            /* MANUAL TYPING MODE VIEW */
            <form onSubmit={handleManualSubmit} className="w-full max-w-md my-2 space-y-2">
              <div className="flex items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-lg focus-within:border-[#0E7C5B] focus-within:ring-2 focus-within:ring-emerald-600/15 transition-colors">
                <input
                  type="text"
                  placeholder="e.g. 5 Coke sale panniten, 20 kilo rice..."
                  value={manualInputText}
                  onChange={(e) => setManualInputText(e.target.value)}
                  autoFocus
                  className="flex-1 min-w-0 bg-transparent px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!manualInputText.trim() || isProcessing}
                  aria-label="Submit command"
                  className="w-9 h-9 shrink-0 bg-[#0E7C5B] hover:bg-[#0B6348] disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-md flex items-center justify-center transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Tip: Press <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-medium text-slate-600">Enter</kbd> to submit
              </p>
            </form>
          )}

          {/* Recognized Text Bubble */}
          {recognizedText && (
            <div className="w-full max-w-md bg-slate-50 border border-slate-200/80 rounded-lg px-3.5 py-2.5 text-center">
              <p className="text-sm font-semibold text-slate-800">
                “{recognizedText}”
              </p>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200/80 px-3.5 py-2 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Action Success Card */}
          {actionSuccessMessage && (
            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-4 py-2.5 rounded-lg">
              <Check className="w-4 h-4 text-[#0E7C5B] shrink-0" />
              <span>{actionSuccessMessage}</span>
            </div>
          )}
        </div>
      </div>

      {/* CLARIFICATION STATE */}
      {intentResult && intentResult.action === 'NEED_CLARIFICATION' && (
        <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-5 text-center space-y-3.5 max-w-lg mx-auto">
          <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {intentResult.clarification_prompt_ta || 'எவ்வளவு எண்ணிக்கை?'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {intentResult.clarification_prompt_en || 'Please specify the quantity'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {[1, 2, 5, 10, 15, 20].map((qty) => (
              <button
                key={qty}
                onClick={() => handleResolveQuantity(qty)}
                className="px-3.5 py-2 bg-white hover:bg-amber-50 border border-amber-200 rounded-lg text-xs font-semibold text-slate-800 transition-colors"
              >
                {qty} {intentResult.unit || 'bottles'}
              </button>
            ))}
          </div>

          <div className="pt-1 flex items-center justify-center gap-2.5">
            <Button size="sm" variant="outline" onClick={handleCancelAction}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={handleStartRecording}
              leftIcon={<Mic className="w-3.5 h-3.5" />}
            >
              Speak Quantity
            </Button>
          </div>
        </div>
      )}

      {/* DIRECT QUERY RESPONSE CARD (Read-only queries without confirmation) */}
      {intentResult && intentResult.is_read_only && (
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs space-y-3 max-w-lg mx-auto text-left">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Instant Answer
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              {intentResult.action === 'CHECK_STOCK'
                ? 'Stock Status'
                : intentResult.action === 'FAST_MOVING_REPORT'
                ? '🚀 Fast Moving'
                : intentResult.action === 'SLOW_MOVING_REPORT'
                ? '🐢 Poor Moving'
                : intentResult.action === 'EXPIRY_REPORT'
                ? '📅 Expiry Alert'
                : 'Low Stock Report'}
            </span>
          </div>

          {/* Stock Query Display */}
          {intentResult.action === 'CHECK_STOCK' && intentResult.query_response_data && (
            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-slate-900">
                {intentResult.product}
              </h3>
              <p className="text-2xl font-black text-emerald-700">
                {intentResult.query_response_data.current} <span className="text-base font-semibold text-slate-500">{intentResult.query_response_data.unit} in stock</span>
              </p>
              <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
                <span>Min Required: {intentResult.query_response_data.minimum} {intentResult.query_response_data.unit}</span>
                {intentResult.query_response_data.expiry && (
                  <span>Expiry: {intentResult.query_response_data.expiry}</span>
                )}
              </div>
            </div>
          )}

          {/* Fast Moving Direct Display */}
          {intentResult.action === 'FAST_MOVING_REPORT' && (
            <div className="space-y-2">
              <h3 className="text-base font-extrabold text-emerald-800 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-emerald-600" />
                <span>Fastest Selling Products (அதிக விற்பனை)</span>
              </h3>
              <div className="space-y-1.5">
                {velocity.fastMoving.map((item, i) => (
                  <div key={item.product_id} className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{i + 1}. {item.product_name}</span>
                    <span className="font-extrabold text-emerald-700">{item.units_sold} {item.unit} sold (₹{item.total_revenue})</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Slow / Poor Moving Direct Display */}
          {intentResult.action === 'SLOW_MOVING_REPORT' && (
            <div className="space-y-2">
              <h3 className="text-base font-extrabold text-amber-800 flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-amber-600" />
                <span>Slow Moving / Stagnant Stock (தேங்கிய இருப்பு)</span>
              </h3>
              <div className="space-y-1.5">
                {velocity.slowMoving.map((item, i) => (
                  <div key={item.product_id} className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{item.product_name}</p>
                      <p className="text-[10px] text-slate-500">{item.recommendation_ta}</p>
                    </div>
                    <span className="font-extrabold text-amber-800 shrink-0">{item.current_quantity} {item.unit} left</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Expiry Report Direct Display */}
          {intentResult.action === 'EXPIRY_REPORT' && (
            <div className="space-y-2">
              <h3 className="text-base font-extrabold text-rose-800 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-rose-600" />
                <span>Batches Expiring Soon (காலாவதியாகும் பொருட்கள்)</span>
              </h3>
              <div className="space-y-1.5">
                {velocity.expiringSoon.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">No products expiring in the next 30 days. 🎉</p>
                ) : (
                  velocity.expiringSoon.map((e) => (
                    <div key={e.product.id} className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{e.product.name}</p>
                        <p className="text-[10px] text-rose-700 font-semibold">Expiry: {e.product.expiry_date}</p>
                      </div>
                      <span className="font-extrabold text-rose-700 bg-white px-2 py-1 rounded-lg border border-rose-200">
                        {e.daysRemaining} days left
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Low Stock Report Display */}
          {intentResult.action === 'LOW_STOCK_REPORT' && Array.isArray(intentResult.query_response_data) && (
            <div className="space-y-2">
              <h3 className="text-base font-extrabold text-slate-900">
                {intentResult.query_response_data.length} Products Below Minimum Stock
              </h3>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {intentResult.query_response_data.map((item: any) => (
                  <div key={item.id} className="p-2 bg-amber-50/70 border border-amber-200 rounded-xl flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{item.name}</span>
                    <span className="font-extrabold text-amber-700">{item.quantity} / {item.minimum_quantity} {item.unit}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 text-right">
            <Button size="sm" variant="outline" onClick={() => setIntentResult(null)}>
              Done
            </Button>
          </div>
        </div>
      )}

      {/* SAFETY CONFIRMATION CARD (For ADD_STOCK & RECORD_SALE) */}
      {intentResult && !intentResult.is_read_only && intentResult.action !== 'NEED_CLARIFICATION' && intentResult.action !== 'UNKNOWN' && (
        <IntentConfirmationCard
          intent={intentResult}
          products={products}
          onConfirm={handleConfirmAction}
          onCancel={handleCancelAction}
          isLoading={isProcessing}
          language={language}
        />
      )}

      {/* 1-Tap Sample Chips for Quick Testing */}
      {showChips && <QuickVoiceChips onSelectPrompt={handleSelectSamplePrompt} language={language} />}
    </div>
  );
}
