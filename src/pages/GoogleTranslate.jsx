import React, { useEffect, useState } from 'react';
import { MdGTranslate } from 'react-icons/md';

const GoogleTranslate = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!document.getElementById('google-translate-script')) {
      const script = document.createElement('script');
      script.setAttribute('id', 'google-translate-script');
      script.setAttribute(
        'src',
        '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
      );
      document.body.appendChild(script);

      window.googleTranslateElementInit = () => {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            layout: window.google.translate.TranslateElement.FloatVertical,
          },
          'google_translate_element'
        );
      };
    }
  }, []);

  const toggleVisibility = () => {
    setVisible((prev) => !prev);
  };

  return (
    <>
      <style jsx>{`
        /* The CSS styles are now embedded within the component */
        /* Container */
        .translate-container {
          position: relative;
          display: inline-block;
        }

        /* Icon button */
        .translate-icon-button {
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px;
          border-radius: 8px;
          transition: background 0.2s ease-in-out;
        }

        .translate-icon-button:hover {
          background-color: #f0f0f0;
        }

        /* Dropdown visibility */
        .translate-dropdown {
          position: absolute;
          top: 100%;
          left: 0;
          margin-top: 8px;
          z-index: 9999;
          transition: all 0.3s ease-in-out;
        }

        .translate-dropdown.hidden {
          display: none;
        }

        .translate-dropdown.visible {
          display: block;
        }

        /* Style the dropdown */
        .goog-te-combo {
          width: 140px !important;
          padding: 6px;
          font-size: 14px;
          border-radius: 6px;
          border: 1px solid #ccc;
          background-color: #fff;
        }

        /* Hide branding */
        // .goog-logo-link {
        //   display: none !important;
        // }

        // .goog-te-gadget span {
        //   display: none !important;
        // }

        // #google_translate_element {
        //   font-size: 0;
        // }
      `}</style>
      <div className="translate-container">
        <button onClick={toggleVisibility} className="translate-icon-button">
          <MdGTranslate size={24} color="#444" />
        </button>

        <div
          id="google_translate_element"
          className={`translate-dropdown ${visible ? 'visible' : 'hidden'}`}
        />
      </div>
    </>
  );
};

export default GoogleTranslate;