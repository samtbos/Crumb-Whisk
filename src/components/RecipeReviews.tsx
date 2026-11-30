import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { Pencil, Star, Trash2 } from 'lucide-react';
import {
  BLUEPRINT_LIMITS,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { useFirebase } from '../context/FirebaseContext';

interface ReviewDoc {
  id: string;
  recipeSlug: string;
  authorId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

interface RecipeReviewsProps {
  recipeSlug: string;
  recipeTitle: string;
}

function formatDate(ts: Timestamp | null): string {
  if (!ts) return 'Just now';
  try {
    return ts.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recently';
  }
}

export function RecipeReviews({ recipeSlug, recipeTitle }: RecipeReviewsProps) {
  const { user, isVerified, userProfile, openAuthModal } = useFirebase();
  const [reviews, setReviews] = useState<ReviewDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setLoadError(null);
    setEditingId(null);
    setComment('');
    setRating(5);

    const reviewsPath = 'recipeReviews';
    const q = query(
      collection(db, reviewsPath),
      where('recipeSlug', '==', recipeSlug),
      where('isPublic', '==', true)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: ReviewDoc[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          items.push({
            id: docSnap.id,
            recipeSlug: String(data.recipeSlug ?? recipeSlug),
            authorId: String(data.authorId ?? ''),
            authorName: String(data.authorName ?? 'Home Baker'),
            rating: Number(data.rating ?? 5),
            comment: String(data.comment ?? ''),
            createdAt: (data.createdAt as Timestamp) ?? null,
            updatedAt: (data.updatedAt as Timestamp) ?? null,
          });
        });
        items.sort((a, b) => {
          const aMs = a.createdAt ? a.createdAt.toMillis() : Date.now();
          const bMs = b.createdAt ? b.createdAt.toMillis() : Date.now();
          return bMs - aMs;
        });
        setReviews(items);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        setLoadError('Unable to load community reviews right now.');
        try {
          handleFirestoreError(error, OperationType.LIST, reviewsPath);
        } catch {
          // Logged for diagnostics
        }
      }
    );

    return () => unsubscribe();
  }, [recipeSlug]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  const userExistingReview = useMemo(
    () => (user ? reviews.find((r) => r.authorId === user.uid) ?? null : null),
    [reviews, user]
  );

  const handleStartEdit = (rev: ReviewDoc) => {
    setEditingId(rev.id);
    setRating(rev.rating);
    setComment(rev.comment);
    setFormError(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setRating(5);
    setComment('');
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user || !isVerified) {
      setFormError('Please sign in with a verified account to publish a review.');
      return;
    }

    const trimmedComment = comment.trim().slice(0, BLUEPRINT_LIMITS.REVIEW_COMMENT_MAX);
    if (trimmedComment.length < BLUEPRINT_LIMITS.REVIEW_COMMENT_MIN) {
      setFormError(
        `Please share at least ${BLUEPRINT_LIMITS.REVIEW_COMMENT_MIN} characters about how your bake turned out.`
      );
      return;
    }

    const safeRating = Math.min(5, Math.max(1, Math.round(rating)));
    const safeAuthorName = (
      userProfile?.displayName?.trim() ||
      user.displayName?.trim() ||
      'Home Baker'
    ).slice(0, BLUEPRINT_LIMITS.AUTHOR_NAME_MAX);

    setSubmitting(true);
    try {
      if (editingId) {
        const docPath = `recipeReviews/${editingId}`;
        try {
          await updateDoc(doc(db, 'recipeReviews', editingId), {
            authorName: safeAuthorName,
            rating: safeRating,
            comment: trimmedComment,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, docPath);
        }
        setEditingId(null);
      } else {
        const reviewId = `${recipeSlug.slice(0, 48)}_${user.uid.slice(0, 32)}_${Date.now()}`;
        const docPath = `recipeReviews/${reviewId}`;
        try {
          await setDoc(doc(db, 'recipeReviews', reviewId), {
            recipeSlug,
            authorId: user.uid,
            authorName: safeAuthorName,
            rating: safeRating,
            comment: trimmedComment,
            isPublic: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, docPath);
        }
      }
      setComment('');
      setRating(5);
    } catch {
      setFormError('Could not save your baking review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    const docPath = `recipeReviews/${reviewId}`;
    try {
      await deleteDoc(doc(db, 'recipeReviews', reviewId));
      if (editingId === reviewId) {
        handleCancelEdit();
      }
    } catch (err) {
      setFormError('Could not delete review right now.');
      try {
        handleFirestoreError(err, OperationType.DELETE, docPath);
      } catch {
        // Logged
      }
    }
  };

  return (
    <section
      id="community-reviews"
      aria-labelledby="reviews-heading"
      className="mt-14 pt-10 border-t border-stone-200 no-print"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h2 id="reviews-heading" className="font-serif text-2xl font-medium text-stone-900">
            Baker Reviews &amp; Oven Notes
          </h2>
          <p className="mt-1 text-xs text-stone-500 font-mono tabular-nums">
            {averageRating
              ? `${averageRating} / 5 average · ${reviews.length} ${
                  reviews.length === 1 ? 'review' : 'reviews'
                }`
              : `No reader reviews yet for ${recipeTitle}`}
          </p>
        </div>
      </div>

      {/* Review Composer or Sign-In Prompt */}
      <div className="mt-6">
        {!user ? (
          <div className="bg-[#F7F5F2] border border-stone-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-stone-900">
                Tried this recipe in your oven?
              </p>
              <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                Create an account or sign in with Google, Apple, or Email to leave a star rating,
                track your baking history, and share tips.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="px-4 py-2 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-10"
            >
              Sign In / Join
            </button>
          </div>
        ) : !isVerified ? (
          <div className="bg-[#F7F5F2] border border-stone-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-stone-600">
            <span>
              Please verify your email address (<strong className="text-stone-900">{user.email}</strong>)
              to publish community reviews.
            </span>
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              className="font-medium text-rose-900 underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              Verify Email
            </button>
          </div>
        ) : !editingId && userExistingReview ? (
          <div className="bg-[#F7F5F2] border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
            <span>
              You have reviewed this bake as{' '}
              <strong className="text-stone-900">{userExistingReview.authorName}</strong>.
            </span>
            <button
              type="button"
              onClick={() => handleStartEdit(userExistingReview)}
              className="font-medium text-rose-900 hover:underline underline-offset-4 cursor-pointer"
            >
              Edit your review
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-[#F7F5F2] border border-stone-200 p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-stone-600">
                Posting as{' '}
                <strong className="text-stone-900">
                  {userProfile?.displayName || user.displayName || 'Home Baker'}
                </strong>
              </div>

              {/* Interactive 1-5 Star Selector */}
              <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        star <= rating
                          ? 'fill-rose-900 text-rose-900'
                          : 'text-stone-300 hover:text-stone-500'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 font-mono text-xs text-stone-600 tabular-nums">
                  {rating}/5
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="review-comment" className="sr-only">
                Your baking review
              </label>
              <textarea
                id="review-comment"
                rows={3}
                value={comment}
                maxLength={BLUEPRINT_LIMITS.REVIEW_COMMENT_MAX}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how the crumb turned out, oven timing adjustments, or flavor swaps..."
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 placeholder:text-stone-400 focus:border-rose-900"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-stone-500">
                <span>Public review (your email address is never shown)</span>
                <span className="font-mono tabular-nums">
                  {comment.length}/{BLUEPRINT_LIMITS.REVIEW_COMMENT_MAX}
                </span>
              </div>
            </div>

            {formError && <p className="text-xs text-rose-900 font-medium">{formError}</p>}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-10"
              >
                {submitting
                  ? 'Saving...'
                  : editingId
                  ? 'Update Review'
                  : 'Publish Review'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-3 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
      </div>

      {/* Reviews List */}
      <div className="mt-8">
        {loading ? (
          <p className="text-sm text-stone-500 py-4">Loading reader reviews...</p>
        ) : loadError ? (
          <p className="text-sm text-rose-900 py-4">{loadError}</p>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-stone-500 py-4">
            Be the first home baker to review this recipe.
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {reviews.map((rev) => {
              const isOwn = user?.uid === rev.authorId;
              return (
                <li key={rev.id} className="py-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                        <span className="font-medium text-stone-900">{rev.authorName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-rose-900 font-semibold">
                          {rev.rating} / 5 stars
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(rev.createdAt)}</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-stone-700 max-w-2xl">
                        {rev.comment}
                      </p>
                    </div>

                    {isOwn && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(rev)}
                          aria-label="Edit your review"
                          className="p-2 text-stone-400 hover:text-stone-900 rounded cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(rev.id)}
                          aria-label="Delete your review"
                          className="p-2 text-stone-400 hover:text-rose-900 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
