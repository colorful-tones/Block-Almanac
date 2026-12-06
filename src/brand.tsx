/**
 * Typesetter monogram from the approved Paper identity.
 * Transparent counters let the editor supply its own icon color and background.
 *
 * @param {Object} root0           Component props.
 * @param {string} root0.className Optional editor-only styling hook.
 */
export default function BrandMark( {
	className,
}: { className?: string } = {} ) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="24"
			height="24"
			viewBox="0 0 96 96"
			className={ className }
			aria-hidden="true"
			focusable="false"
		>
			<path
				fill="currentColor"
				fillRule="evenodd"
				d="M12 12H30V84H12ZM38 12H68L84 28V40L68 48H38ZM38 56H68L84 64V76L68 84H38ZM49 24H66V34H49ZM49 66H66V76H49Z"
			/>
		</svg>
	);
}
