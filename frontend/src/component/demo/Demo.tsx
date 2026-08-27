import { lazy, Suspense, type JSX } from 'react';
import useUiConfig from 'hooks/api/getters/useUiConfig/useUiConfig';

// The demo tour and its dependencies (tour engine, tooltips, topic content)
// are only rendered when the instance runs in demo mode, so they are loaded
// lazily to stay off the entry bundle for every regular instance.
const DemoContent = lazy(() => import('./DemoContent.tsx'));

interface IDemoProps {
    children: JSX.Element;
}

export const Demo = ({ children }: IDemoProps): JSX.Element => {
    const { uiConfig } = useUiConfig();

    if (!uiConfig.flags.demo) return children;

    return (
        <Suspense fallback={children}>
            <DemoContent>{children}</DemoContent>
        </Suspense>
    );
};
