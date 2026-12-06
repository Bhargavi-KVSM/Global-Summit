import React, { useEffect, useState } from "react";
import { CheckCircle2, MessageSquareHeart, Send, Star, X } from "lucide-react";
import { LIKED_OPTIONS, submitSummitFeedback } from "./feedbackConfig";

const RATING_LABELS = {
  1: "Needs work",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent!"
};

export default function FeedbackModal({ open, routeContext = "", onClose }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [liked, setLiked] = useState([]);
  const [improvement, setImprovement] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setRating(0);
      setHoverRating(0);
      setLiked([]);
      setImprovement("");
      setSubmitting(false);
      setSubmitted(false);
    }
  }, [open]);

  if (!open) return null;

  const toggleLiked = (option) => {
    setLiked((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating || submitting) return;
    setSubmitting(true);
    await submitSummitFeedback({ rating, liked, improvement, routeContext });
    setSubmitting(false);
    setSubmitted(true);
  };

  const displayRating = hoverRating || rating;

  return (
    <div className="shade" onClick={onClose}>
      <section
        className="fb-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Share your feedback"
      >
        <header className="fb-head">
          <div className="fb-head-title">
            <span className="fb-head-icon" aria-hidden="true">
              <MessageSquareHeart size={18} />
            </span>
            <div>
              <b>Quick Feedback</b>
              <small>Help us improve NavAIgator</small>
            </div>
          </div>
          <button type="button" className="fb-close" onClick={onClose} aria-label="Close feedback">
            <X size={18} />
          </button>
        </header>

        {submitted ? (
          <div className="fb-success">
            <CheckCircle2 size={44} className="fb-success-icon" />
            <h3>Thank you for your feedback!</h3>
            <p>Your response has been recorded and helps us make summit navigation even better.</p>
            <button type="button" className="fb-submit-btn" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form className="fb-body" onSubmit={handleSubmit}>
            {/* Category 1: 5-Star Rating */}
            <div className="fb-section">
              <label className="fb-q-label">
                1. Rate your experience <span className="fb-req">*</span>
              </label>
              <div className="fb-stars-row" role="radiogroup" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= displayRating;
                  return (
                    <button
                      key={star}
                      type="button"
                      className={`fb-star-btn ${active ? "is-active" : ""}`}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                      aria-checked={rating === star}
                      role="radio"
                    >
                      <Star
                        size={28}
                        fill={active ? "#f59e0b" : "none"}
                        stroke={active ? "#d97706" : "#94a3b8"}
                      />
                    </button>
                  );
                })}
                {displayRating > 0 && (
                  <span className="fb-rating-word">{RATING_LABELS[displayRating]}</span>
                )}
              </div>
            </div>

            {/* Category 2: What did you like? */}
            <div className="fb-section">
              <label className="fb-q-label">2. What did you like about our application?</label>
              <div className="fb-chips-grid">
                {LIKED_OPTIONS.map((option) => {
                  const selected = liked.includes(option);
                  return (
                    <button
                      key={option}
                      type="button"
                      className={`fb-chip ${selected ? "is-selected" : ""}`}
                      onClick={() => toggleLiked(option)}
                      aria-pressed={selected}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category 3: What more could we improve? */}
            <div className="fb-section">
              <label className="fb-q-label" htmlFor="fb-improve-input">
                3. What more could we improve?
              </label>
              <textarea
                id="fb-improve-input"
                className="fb-textarea"
                rows={3}
                value={improvement}
                onChange={(e) => setImprovement(e.target.value)}
                placeholder="Share suggestions, missing landmarks, or anything we can make better..."
              />
            </div>

            <button
              type="submit"
              className="fb-submit-btn"
              disabled={!rating || submitting}
            >
              <Send size={15} />
              <span>{submitting ? "Sending..." : "Submit Feedback"}</span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
