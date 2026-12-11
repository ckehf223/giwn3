export default function ContactPage({ notify }) {
  return (
    <main id="main" className="contact-page narrow-page" tabIndex="-1">
      <div className="contact-heading">
        <h1>Contact</h1>
      </div>
      <p className="contact-intro">
        I'm a Paragraph. Click here to add your own text and edit me. It’s easy. Just click “Edit
        Text” or double click me and you can start adding your own content and make changes to the
        font.
      </p>
      <div className="contact-information">
        <p>
          <strong>Telephone (10:00 - 17:00, Weedend&amp;Holiday Off)</strong>
          <br />
          +82 (0)2-123-4567
        </p>
        <p>
          <strong>E-mail</strong>
          <br />
          ceramix@gmail.com
        </p>
        <p>
          <strong>Address</strong>
          <br />
          Seoul, Korea
        </p>
        <p>
          <strong>SNS</strong>
          <br />
          <a href="#">Instagram</a> / <a href="#">Behance</a> / <a href="#">Vimeo</a>
        </p>
      </div>
      <div className="contact-heading contact-inquire">
        <h2>Inquire</h2>
      </div>
      <form
        name="giwn-contact"
        className="contact-form"
        data-ui-only="true"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          notify('문의 전송 기능을 준비 중입니다.');
        }}
      >
        <div className="contact-field">
          <label htmlFor="contact-name">Name</label>
          <input id="contact-name" name="name" autoComplete="name" type="text" />
        </div>
        <div className="contact-field">
          <label htmlFor="contact-email">E-mail</label>
          <input type="text" id="contact-email" name="email" autoComplete="email" />
        </div>
        <div className="contact-field">
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows="3" />
        </div>
        <button className="button contact-submit" type="submit">
          Contact
        </button>
      </form>
    </main>
  );
}
