/** Khung bài nhấp nháy mờ, cùng bố cục với PostCard để không giật khi bài hiện ra. */
export default function PostListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div role="status" aria-label="Đang tải bài viết">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="b-card b-skel" aria-hidden="true">
          <div>
            <i style={{ width: 160, height: 14 }} />
            <i style={{ width: "92%", height: 24, marginTop: 14 }} />
            <i style={{ width: "70%", height: 16, marginTop: 12 }} />
            <i style={{ width: 220, height: 13, marginTop: 20 }} />
          </div>
          <i className="b-thumb" />
        </div>
      ))}
    </div>
  );
}
