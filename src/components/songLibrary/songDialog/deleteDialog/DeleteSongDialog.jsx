import Button from "../../../shared/button/Button";


const DeleteSongDialog = props => {

    return (
        <div>
            <h3 className="h-font txt-cream font-22px">
                Are you sure you want to delete {props.title}?
            </h3>
            <div className="flex gap-8px jst-slf-center">
                <button style={{ padding: '6px', width: '50px' }} className="border-box body-txt-font txt-indigo-deep font-15px
                background-orange border-none border-radious-6px pointer">yes</button>
                <button style={{ padding: '6px', width: '50px' }} className="border-box body-txt-font txt-indigo-deep font-15px
                background-orange border-none border-radious-6px pointer"
                    onClick={props.closeDialog}>no</button>
            </div>
        </div>
    );
};

export default DeleteSongDialog;