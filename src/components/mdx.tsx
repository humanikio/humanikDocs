import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { EndpointHeader } from '@/components/endpoint-header';
import { ApiSetup } from '@/components/api-setup';
import { AllocationChain, AnswerModes, CallPath, VoicePipeline } from '@/components/diagrams';
import {
  BoardNodes,
  DeviceRegistries,
  DeviceTransport,
  ToolBridge,
  ToolCallFlow,
  ToolSplit,
  TransportDirections,
  WhereToolsRun,
} from '@/components/device-diagrams';
import { EmployeeShapes, EmployeeStates, WhoIsWho } from '@/components/huma-figures';
import { Platforms, TwoPrograms } from '@/components/install-figures';
import { SealCheck, SigningLifecycle } from '@/components/signing-figures';
import {
  ConsoleFrame,
  DeployFlow,
  EnvSources,
  NovaActsForYou,
  RequestPath,
  ServiceStates,
  WebServiceJourney,
} from '@/components/cloud-figures';
import { ExplainerVideo } from '@/components/explainer-video';
import { GeneratedDiagram } from '@/components/generated-diagram';
import { PebbleMark } from '@/components/pebble-mark';
import type { MDXComponents } from 'mdx/types';

// Components available in every MDX file without an import. Anything used in
// `content/` must be registered here or the build fails at prerender.
export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    ExplainerVideo,
    GeneratedDiagram,
    Step,
    Steps,
    Tab,
    Tabs,
    Accordion,
    Accordions,
    EndpointHeader,
    ApiSetup,
    AllocationChain,
    AnswerModes,
    CallPath,
    VoicePipeline,
    BoardNodes,
    DeviceRegistries,
    DeviceTransport,
    ToolBridge,
    ToolCallFlow,
    ToolSplit,
    TransportDirections,
    WhereToolsRun,
    WhoIsWho,
    EmployeeShapes,
    EmployeeStates,
    Platforms,
    TwoPrograms,
    SigningLifecycle,
    SealCheck,
    WebServiceJourney,
    DeployFlow,
    NovaActsForYou,
    ServiceStates,
    RequestPath,
    EnvSources,
    ConsoleFrame,
    PebbleMark,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
