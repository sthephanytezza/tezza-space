import type { SVGProps } from 'react';

const SvgComponentMock = (props: SVGProps<SVGSVGElement>) => {
  return <svg aria-hidden="true" data-testid="svg-component-mock" {...props} />;
};

export default SvgComponentMock;
