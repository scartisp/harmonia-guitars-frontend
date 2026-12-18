import './ListContainer.css'
import { Children, useState } from 'react';

const COLLAPSED_COUNT = 3;

const ListContainer = ({ children, title, emptyText = 'Nothing here yet.' }) => {
    const [isCollapsed, setCollapsed] = useState(true);
    const count = Children.count(children);

    return (
        <div className='list-container border-box background-indigo-deep align-self-center width-100 max-width-1300'>
            <p className="list-container-title flex jst-cnt-spc-between align-items-center margin-0">
                <span className="list-container-heading h-font font-46px txt-cream uppercase">{title}</span>
                {count > COLLAPSED_COUNT &&
                    <button type='button' className="list-container-toggle body-txt-font font-15px txt-indigo-deep background-orange pointer"
                        onClick={() => setCollapsed(!isCollapsed)}>
                        {isCollapsed ? `Expand List (${count})` : 'Collapse List'}
                    </button>}
            </p>
            {count === 0
                ? <p className='body-txt-font font-18px txt-cream list-container-empty'>{emptyText}</p>
                : <div className={`card-grid-div ${isCollapsed ? 'list-collapsed' : ''}`}>{children}</div>}
        </div>
    );
};

export default ListContainer;
