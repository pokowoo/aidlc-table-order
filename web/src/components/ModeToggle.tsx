import { useLocation, useNavigate } from "react-router-dom";
import { readLastTable } from "../lastTable";

/** 손님 화면이면 /admin으로, 관리자 화면이면 마지막 테이블(기본 1)의 손님 화면으로 (BR7.1). 인증 없음. */
export default function ModeToggle() {
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = location.pathname.startsWith("/admin");

  function handleClick() {
    navigate(isAdmin ? `/table/${readLastTable()}` : "/admin");
  }

  return (
    <button type="button" className="mode-toggle" data-testid="mode-toggle-button" onClick={handleClick}>
      {isAdmin ? "손님 화면으로" : "관리자 화면으로"}
    </button>
  );
}
