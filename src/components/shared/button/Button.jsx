import { ArrowRight } from 'lucide-react';

const Button = ({ onClick, type = 'button', text, border = 'none', txtColor, backgroundColor, fontWeight, arrowColor, className = '' }) => {
    return (
        <button type={type} onClick={onClick} style={{ borderRadius: '6px', border }}
            className={`general-btn-padding flex align-items-center jst-cnt-center body-txt-font font-15px uppercase pointer
                ${txtColor ?? ''} ${fontWeight ?? ''} ${backgroundColor ?? ''} ${className}`}>
            {text}
            <ArrowRight style={{ paddingLeft: '10px' }} color={arrowColor} />
        </button>
    );
};

export default Button;
