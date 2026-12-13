import '../styles/application.css';

export default function ApplicationPage() {
  return (
    <main id="main" className="application-page" tabIndex="-1">
      <header className="application-heading">
        <p className="application-eyebrow">GIWN — APPLICATION</p>
        <h1>신청서</h1>
        <p>신청하실 내용과 연락받으실 정보를 알려주세요.</p>
      </header>
      <form
        className="application-form"
        aria-label="GIWN 신청서"
        aria-describedby="application-status"
        data-ui-only="true"
        onSubmit={(event) => event.preventDefault()}
      >
        <p id="application-status" className="application-status">
          현재 신청 접수를 준비 중입니다. 정식 오픈 후 신청하실 수 있습니다.
        </p>
        <fieldset>
          <legend><span>01</span> 기본 정보</legend>
          <p className="application-section-note">연락받으실 정보를 입력해 주세요.</p>
          <div className="application-grid">
            <label className="application-field">
              <span>이름 <span className="application-required">(필수)</span></span>
              <input name="name" autoComplete="name" placeholder="이름을 입력해 주세요" maxLength={80} required />
            </label>
            <label className="application-field">
              <span>연락처 <span className="application-required">(필수)</span></span>
              <input name="phone" type="tel" autoComplete="tel" placeholder="010-0000-0000" maxLength={30} required />
            </label>
            <label className="application-field application-field-wide">
              <span>이메일 <span className="application-optional">(선택)</span></span>
              <input name="email" type="email" autoComplete="email" placeholder="example@email.com" maxLength={254} />
            </label>
          </div>
        </fieldset>
        <fieldset>
          <legend><span>02</span> 신청 정보</legend>
          <p className="application-section-note">관심 있는 분야와 신청 내용을 남겨주세요.</p>
          <div className="application-grid">
            <div className="application-field application-field-wide">
              <label htmlFor="application-category">신청 분야 <span className="application-required">(필수)</span></label>
              <select id="application-category" name="category" defaultValue="" required>
                <option value="" disabled>신청 분야를 선택해 주세요</option>
                <option value="object">Object</option>
                <option value="balance">Balance</option>
                <option value="package">Package</option>
                <option value="other">기타</option>
              </select>
            </div>
            <label className="application-field application-field-wide">
              <span>신청 내용 <span className="application-required">(필수)</span></span>
              <textarea name="message" rows={5} placeholder="신청하실 내용을 자유롭게 적어주세요" maxLength={3000} required />
            </label>
            <label className="application-field application-field-wide">
              <span>추가 요청사항 <span className="application-optional">(선택)</span></span>
              <textarea name="requests" rows={3} placeholder="추가로 전하고 싶은 이야기가 있다면 남겨주세요" maxLength={2000} />
            </label>
          </div>
        </fieldset>
        <div className="application-submit-area">
          <p>접수 일정과 자세한 신청 항목은 추후 안내해 드립니다.</p>
          <button type="submit" disabled>신청하기 · 준비 중</button>
        </div>
      </form>
    </main>
  );
}
