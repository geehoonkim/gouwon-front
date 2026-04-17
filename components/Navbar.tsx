import Link from "next/link";

export default function Navbar() {
  return (
    <nav style={{ padding: "20px", borderBottom: "1px solid #ccc" }}>
      <Link href="/home">홈</Link> |{" "}
      <Link href="/about">모임소개</Link> |{" "}
      <Link href="/notices">공지</Link> |{" "}
      <Link href="/members">멤버</Link> |{" "}
      <Link href="/meeting">이번달 모임</Link> |{" "}
      <Link href="/insight">열음</Link> |{" "}
      <Link href="/recommendations">추천콘텐츠</Link> |{" "}
      <Link href="/mypage">마이페이지</Link>
    </nav>
  );
}