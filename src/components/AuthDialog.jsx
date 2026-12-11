import { useEffect, useState } from 'react';
import Dialog from './Dialog';
import Icon from './Icon';
import RichText from './RichText';
import policies from '../data/policies.json';
import '../styles/auth.css';

function Field({ label, type = 'text', name, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className="input_form">
      <input
        aria-label={label}
        placeholder={label}
        name={name}
        type={type === 'password' && show ? 'text' : type}
        {...props}
      />
      {type === 'password' && (
        <button
          className="auth-password-toggle"
          type="button"
          aria-label={show ? '비밀번호 숨기기' : '비밀번호 표시'}
          onClick={() => setShow(!show)}
        >
          {show ? '숨김' : '표시'}
        </button>
      )}
    </div>
  );
}

export default function AuthDialog({ kind, setKind, onClose, notify }) {
  const [agreements, setAgreements] = useState([false, false]);
  const [tab, setTab] = useState('id');
  const [method, setMethod] = useState('email');
  const [preview, setPreview] = useState('');
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  const title = {
    login: '로그인',
    join: '약관동의',
    signup: '회원가입',
    find: tab === 'id' ? '아이디 찾기' : '비밀번호 찾기',
    guest: '비회원 주문조회',
  }[kind];
  function submit(e) {
    e.preventDefault();
    if (kind === 'join') {
      if (!agreements.every(Boolean)) {
        notify('필수 약관에 동의해 주세요.');
        return;
      }
      setKind('signup');
      return;
    }
    const form = new FormData(e.currentTarget);
    if (kind === 'signup' && form.get('passwd') !== form.get('passwd_confirm')) {
      notify('비밀번호가 일치하지 않습니다.');
      return;
    }
    notify(
      {
        login: '로그인 기능은 준비 중입니다.',
        signup: '회원가입 기능은 준비 중입니다.',
        find: `${tab === 'id' ? '아이디' : '비밀번호'} 찾기 기능은 준비 중입니다.`,
        guest: '주문 조회 기능은 준비 중입니다.',
      }[kind],
    );
  }
  return (
    <Dialog className="auth-dialog" onClose={onClose} aria-labelledby="auth-title">
      <button type="button" className="close auth-close" onClick={onClose} aria-label="닫기">
        <Icon name="close" />
      </button>
      <div className="modal-header">
        <h2 id="auth-title">{title}</h2>
      </div>
      <article className={`modal_article login p_lr_space pb24 ${kind === 'join' ? 'term' : ''}`}>
        <form onSubmit={submit} key={kind}>
          {kind === 'login' && (
            <>
              <div className="input_block">
                <Field label="이메일" name="uid" type="email" autoComplete="username" required />
                <Field
                  label="비밀번호"
                  name="passwd"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </div>
              <label className="auth-checkbox">
                <input type="checkbox" defaultChecked /> 로그인상태유지
              </label>
            </>
          )}
          {kind === 'guest' && (
            <div className="input_block">
              <Field label="주문번호" name="shop_order_no" required />
              <Field label="연락처" name="shop_callnum" type="tel" required />
            </div>
          )}
          {kind === 'join' && (
            <>
              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={agreements.every(Boolean)}
                  onChange={(e) => setAgreements([e.target.checked, e.target.checked])}
                />{' '}
                이용약관, 개인정보 수집 및 이용에 모두 동의합니다.
              </label>
              {['이용약관 동의', '개인정보 수집 및 이용 동의'].map((label, index) => (
                <div className="auth-policy" key={label}>
                  <label className="auth-checkbox">
                    <input
                      type="checkbox"
                      checked={agreements[index]}
                      onChange={(e) =>
                        setAgreements(
                          agreements.map((v, i) => (i === index ? e.target.checked : v)),
                        )
                      }
                    />{' '}
                    {label} <em>(필수)</em>
                  </label>
                  <RichText className="auth-policy-text" tabIndex="0" html={policies[index]} />
                </div>
              ))}
            </>
          )}
          {kind === 'signup' && (
            <>
              <label className="auth-profile">
                <img src={preview || '/assets/default-profile.png'} alt="프로필 사진" />
                <span>프로필 사진 선택</span>
                <input
                  type="file"
                  accept="image/*"
                  aria-label="프로필 사진 선택"
                  onChange={(e) => {
                    if (e.target.files[0]) setPreview(URL.createObjectURL(e.target.files[0]));
                  }}
                />
              </label>
              <div className="input_block">
                <Field label="이메일" type="email" name="uid" autoComplete="username" required />
                <Field
                  label="비밀번호"
                  type="password"
                  name="passwd"
                  autoComplete="new-password"
                  required
                />
                <Field
                  label="비밀번호 확인"
                  type="password"
                  name="passwd_confirm"
                  autoComplete="new-password"
                  required
                />
                <Field label="이름" name="name" autoComplete="name" />
                <Field label="연락처" type="tel" name="phone" autoComplete="tel" />
              </div>
            </>
          )}
          {kind === 'find' && (
            <>
              <div className="auth-tabs" role="tablist" aria-label="계정 찾기">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'id'}
                  onClick={() => setTab('id')}
                >
                  아이디 찾기
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'password'}
                  onClick={() => setTab('password')}
                >
                  비밀번호 찾기
                </button>
              </div>
              {tab === 'id' && (
                <div className="auth-method">
                  <label>
                    <input
                      type="radio"
                      name="method"
                      checked={method === 'email'}
                      onChange={() => setMethod('email')}
                    />{' '}
                    이메일
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="method"
                      checked={method === 'phone'}
                      onChange={() => setMethod('phone')}
                    />{' '}
                    이름과 연락처
                  </label>
                </div>
              )}
              <div className="input_block">
                {tab === 'password' || method === 'email' ? (
                  <Field label="이메일" name="email" type="email" required />
                ) : (
                  <>
                    <Field label="이름" name="name" required />
                    <Field label="연락처" name="phone" type="tel" required />
                  </>
                )}
              </div>
            </>
          )}
          <button type="submit" className="btn btn-primary btn-block auth-submit">
            {kind === 'join'
              ? '다음'
              : kind === 'find'
                ? '찾기'
                : kind === 'signup'
                  ? '가입하기'
                  : '로그인'}
          </button>
        </form>
        {kind === 'login' && (
          <>
            <div className="over_h">
              <button className="float_l" type="button" onClick={() => setKind('join')}>
                회원가입
              </button>
              <button className="float_r" type="button" onClick={() => setKind('find')}>
                아이디 · 비밀번호 찾기
              </button>
            </div>
            <div className="divider txt_c">
              <div className="border" />
              또는
              <div className="border right" />
            </div>
            <button type="button" className="btn non_btn" onClick={() => setKind('guest')}>
              비회원 주문배송 조회
            </button>
          </>
        )}
      </article>
    </Dialog>
  );
}
