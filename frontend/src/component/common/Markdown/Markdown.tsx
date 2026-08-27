import { Link } from '@mui/material';
import {
    lazy,
    Suspense,
    type AnchorHTMLAttributes,
    type ComponentProps,
} from 'react';
import { useNavigate } from 'react-router';

// The markdown pipeline is a sizable dependency tree; loading it lazily
// keeps it out of the entry bundle for pages that render no markdown.
const ReactMarkdown = lazy(() => import('react-markdown'));

const LinkRenderer = ({
    href = '',
    children,
}: AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const navigate = useNavigate();

    if (href.startsWith('/'))
        return <Link onClick={() => navigate(href)}>{children}</Link>;

    return (
        <Link href={href} target='_blank' rel='noreferrer'>
            {children}
        </Link>
    );
};

type MarkdownProps = ComponentProps<typeof ReactMarkdown> & {
    className?: string;
};

export const Markdown = ({
    components,
    className,
    ...props
}: MarkdownProps) => (
    <div className={className}>
        <Suspense fallback={null}>
            <ReactMarkdown
                components={{ a: LinkRenderer, ...components }}
                {...props}
            />
        </Suspense>
    </div>
);
