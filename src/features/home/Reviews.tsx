import { useState } from "react";
import { Link } from "react-router-dom";
import { reviews, siteCopy } from "../../content/site";
type Review = (typeof reviews)[number];
const inquiry = (
  <Link to="/#contact" className="text-link">
    상담 폼 체험하기 <span aria-hidden="true">↗</span>
  </Link>
);
function ReviewItem({ review, lead }: { review: Review; lead: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={`review ${lead ? "review--lead" : ""}`}>
      <p className="review__label">{review.label}</p>
      <p className="review__quote">“{review.summary}”</p>
      <p className="review__situation">{review.situation}</p>
      {open && <p className="review__body">{review.body}</p>}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "내용 접기" : "내용 더 보기"}{" "}
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
    </article>
  );
}
export function Reviews({ items = reviews }: { items?: Review[] }) {
  return (
    <section id="reviews" className="section reviews">
      <div className="container">
        <div className="section-top">
          <div>
            <p className="eyebrow">{siteCopy.reviews.eyebrow}</p>
            <h2 tabIndex={-1}>
              {siteCopy.reviews.titleLines[0]}
              <br />
              {siteCopy.reviews.titleLines[1]}
            </h2>
          </div>
          <p>{siteCopy.reviews.description}</p>
        </div>
        {items.length ? (
          <div className="reviews__grid">
            {items.map((review, i) => (
              <ReviewItem
                key={`${review.situation}-${i}`}
                review={review}
                lead={i === 0}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>예시 후기를 준비하고 있습니다.</p>
            {inquiry}
          </div>
        )}
      </div>
    </section>
  );
}
